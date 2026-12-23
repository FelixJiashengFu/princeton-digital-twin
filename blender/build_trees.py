"""Low-poly tree crowns for the web app (illustrative species, not a tree survey).

Three crowns, each fitting the unit sphere the page already scales per tree
(radius 1, centred on the origin; the page stretches Y by the tree's height):

  crown_round    broad deciduous crown: three overlapping lumpy blobs
  crown_oval     narrow upright crown
  crown_conifer  three stacked tiers, evergreen

Vertices are pushed in and out by a fixed pseudo-random amount so every crown
reads as foliage rather than a ball. Run:
  .venv/bin/python blender/build_trees.py   -> build/blender/campus-trees.glb
"""
import json, math, pathlib, random

import bpy  # must come before bmesh when running as the pip module
import bmesh

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'build/blender/campus-trees.glb'


def blob(bm, cx, cy, cz, r, sx=1.0, sy=1.0, sz=1.0, rough=0.12, seed=1, sub=1):
    rng = random.Random(seed)
    res = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    for v in res['verts']:
        k = 1 + rng.uniform(-rough, rough)
        v.co.x, v.co.y, v.co.z = cx + v.co.x * sx * k, cy + v.co.y * sy * k, cz + v.co.z * sz * k


def tier(bm, z0, z1, r, segs=9, seed=1):
    rng = random.Random(seed)
    ring = [bm.verts.new((r * (1 + rng.uniform(-.1, .1)) * math.cos(2 * math.pi * (i + .5 * (seed % 2)) / segs),
                          r * (1 + rng.uniform(-.1, .1)) * math.sin(2 * math.pi * (i + .5 * (seed % 2)) / segs), z0))
            for i in range(segs)]
    tip = bm.verts.new((0, 0, z1))
    for i in range(segs):
        bm.faces.new((ring[i], ring[(i + 1) % segs], tip))
    bm.faces.new(list(reversed(ring)))


def finish(name, bm):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bm = bmesh.new()  # Blender Z is up; the exporter turns it into three.js Y
    blob(bm, 0, 0, 0.05, 0.78, seed=3, sub=2)
    blob(bm, 0.38, 0.12, -0.12, 0.6, seed=5)
    blob(bm, -0.32, -0.2, -0.05, 0.62, seed=7)
    blob(bm, 0.05, -0.05, 0.42, 0.52, seed=11)
    finish('crown_round', bm)

    bm = bmesh.new()
    blob(bm, 0, 0, -0.1, 0.72, sx=.8, sy=.8, sz=1.25, seed=13, sub=2)
    blob(bm, 0.12, 0.08, 0.45, 0.48, sx=.85, sy=.85, sz=1.1, seed=17)
    finish('crown_oval', bm)

    bm = bmesh.new()
    tier(bm, -1.0, 0.05, 1.0, seed=1)
    tier(bm, -0.45, 0.62, 0.76, seed=2)
    tier(bm, 0.12, 1.25, 0.5, seed=3)
    finish('crown_conifer', bm)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT), export_format='GLB', export_normals=False,
                              export_texcoords=False, export_materials='NONE', export_apply=True, export_yup=True)
    tris = {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.context.scene.objects}
    print(json.dumps({'blender': bpy.app.version_string, 'crowns': tris}))


if __name__ == '__main__':
    main()
