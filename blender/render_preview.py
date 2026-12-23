"""Render a still of the Blender-generated campus massing with Cycles (CPU).

    python blender/render_preview.py [campus.glb] [out.png] [view]

view is one of: overview (default), core (closer look at the historic core).
Only geometry made by build_models.py is used: no textures or third-party assets.
"""
import math, pathlib, sys

import bpy
from mathutils import Vector

ROOT = pathlib.Path(__file__).resolve().parents[1]
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
GLB = pathlib.Path(argv[0]) if len(argv) > 0 else ROOT / 'build/blender/campus-raw.glb'
OUT = pathlib.Path(argv[1]) if len(argv) > 1 else ROOT / 'build/blender/preview.png'
VIEW = argv[2] if len(argv) > 2 else 'overview'

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(GLB))
scene = bpy.context.scene

# Same palette as the web app: warm stone walls, slate-grey roofs, sage ground.
for m in bpy.data.materials:
    bsdf = m.node_tree.nodes.get('Principled BSDF') if m.node_tree else None
    if not bsdf:
        continue
    rgb = (0.20, 0.23, 0.22) if m.name.startswith('roof') else (0.72, 0.64, 0.50)
    bsdf.inputs['Base Color'].default_value = (*rgb, 1)
    bsdf.inputs['Roughness'].default_value = 0.85

bpy.ops.mesh.primitive_plane_add(size=1, location=(98, -195, -0.02))
ground = bpy.context.object
ground.scale = (2078, 1702, 1)
gm = bpy.data.materials.new('ground')
gm.use_nodes = True
gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.36, 0.45, 0.30, 1)
ground.data.materials.append(gm)

sun_data = bpy.data.lights.new('sun', 'SUN')
sun_data.energy = 2.4
sun_data.angle = math.radians(3)
sun = bpy.data.objects.new('sun', sun_data)
sun.rotation_euler = (math.radians(50), 0, math.radians(-35))
scene.collection.objects.link(sun)

world = bpy.data.worlds.new('sky')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.80, 0.84, 0.80, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35
scene.world = world

cam_data = bpy.data.cameras.new('cam')
cam_data.lens = 50
cam = bpy.data.objects.new('cam', cam_data)
scene.collection.objects.link(cam)
if VIEW == 'core':  # Nassau Hall and the historic core, seen from the south-west
    target, offset = Vector((-170, 230, 0)), Vector((-300, -380, 260))
else:
    target, offset = Vector((-60, 60, 0)), Vector((-700, -900, 780))
cam.location = target + offset
cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam_data.clip_end = 6000
scene.camera = cam

scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 48
scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = 1600, 1000
scene.view_settings.view_transform = 'AgX'
scene.view_settings.exposure = -0.6
scene.render.filepath = str(OUT)
OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.render.render(write_still=True)
print('wrote', OUT)
