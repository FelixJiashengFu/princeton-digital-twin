"""Bake ambient occlusion of the campus massing onto the ground with Cycles.

    python blender/bake_ground_ao.py [campus.glb] [out.png] [size] [samples]

The ground plane spans the model bounds in dist/campus-data.json with
u = (x - xmin) / (xmax - xmin) and v = (zmax - z) / (zmax - zmin), the same
mapping the web app gives its ground, land and road meshes. The result is a
greyscale, non-colour image: 1 = open sky, darker = occluded by nearby walls.
Values are remapped to [0.42, 1] so enclosed courtyards keep some sky light.
It is an illustrative lighting layer, not a sun-hours or shading analysis.
"""
import json, math, pathlib, sys

import bpy

ROOT = pathlib.Path(__file__).resolve().parents[1]
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
GLB = pathlib.Path(argv[0]) if len(argv) > 0 else ROOT / 'build/blender/campus-raw.glb'
OUT = pathlib.Path(argv[1]) if len(argv) > 1 else ROOT / 'build/blender/ground-ao.png'
SIZE = int(argv[2]) if len(argv) > 2 else 2048
SAMPLES = int(argv[3]) if len(argv) > 3 else 64

data = json.loads((ROOT / 'dist/campus-data.json').read_text(encoding='utf-8'))
x0, z0, x1, z1 = data['bounds']

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(GLB))
scene = bpy.context.scene

mesh = bpy.data.meshes.new('ground')
mesh.from_pydata([(x0, -z1, 0), (x1, -z1, 0), (x1, -z0, 0), (x0, -z0, 0)], [], [(0, 1, 2, 3)])
uv = mesh.uv_layers.new(name='UVMap')
for loop, (u, v) in zip(mesh.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
    uv.data[loop.index].uv = (u, v)
ground = bpy.data.objects.new('ground', mesh)
scene.collection.objects.link(ground)

height = round(SIZE * (z1 - z0) / (x1 - x0) / 4) * 4
image = bpy.data.images.new('ground_ao', SIZE, height, alpha=False, float_buffer=True)
image.colorspace_settings.name = 'Non-Color'
mat = bpy.data.materials.new('ground')
mat.use_nodes = True
node = mat.node_tree.nodes.new('ShaderNodeTexImage')
node.image = image
mat.node_tree.nodes.active = node
mesh.materials.append(mat)

world = bpy.data.worlds.new('sky')
scene.world = world
world.light_settings.distance = 12.0  # metres: how far walls darken the ground
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = SAMPLES
scene.render.bake.margin = 2

for o in scene.objects:
    o.select_set(o is ground)
bpy.context.view_layer.objects.active = ground
bpy.ops.object.bake(type='AO')

# Light 3x3 box blur against sampling noise, then write an 8-bit greyscale PNG.
import numpy as np
px = np.array(image.pixels[:], dtype=np.float32).reshape(height, SIZE, 4)[..., 0]
pad = np.pad(px, 1, mode='edge')
px = sum(pad[dy:dy + height, dx:dx + SIZE] for dy in range(3) for dx in range(3)) / 9
# Keep some sky light everywhere: fully enclosed courtyards would otherwise turn black.
FLOOR = 0.42
px = FLOOR + (1 - FLOOR) * px
out = bpy.data.images.new('ao_out', SIZE, height, alpha=False)
out.colorspace_settings.name = 'Non-Color'
rgba = np.ones((height, SIZE, 4), dtype=np.float32)
rgba[..., 0] = rgba[..., 1] = rgba[..., 2] = np.clip(px, 0, 1)
out.pixels = rgba.ravel()
out.filepath_raw = str(OUT)
out.file_format = 'PNG'
scene.render.image_settings.color_mode = 'BW'
OUT.parent.mkdir(parents=True, exist_ok=True)
out.save()
print(json.dumps(dict(out=str(OUT), size=[SIZE, height], samples=SAMPLES, mean=float(px.mean()), min=float(px.min()))))
