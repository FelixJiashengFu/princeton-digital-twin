"""Low-poly campus figures for the web app (illustrative, not real people).

Builds every body part as its own small mesh so the browser can instance each
part and swing the arms and legs while the figures walk:

  torso_student  shirt and trousers top, hip to shoulder        origin at the ground
  torso_prof     long coat to the knee                          origin at the ground
  backpack       on a student's back                            origin at the ground
  briefcase      hangs from the right hand                      origin at the shoulder
  head           skin                                           origin at the ground
  hair           cap of hair                                    origin at the ground
  leg            trouser leg and shoe                           origin at the hip
  arm            sleeve and hand                                origin at the shoulder

Every part is white; the browser colours each instance (shirts, skin tones, hair).
Run:  .venv/bin/python blender/build_people.py   -> build/blender/campus-people.glb
"""
import json, math, pathlib

import bpy  # must come before bmesh when running as the pip module
import bmesh

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'build/blender/campus-people.glb'

HIP, SHOULDER, CHIN = 0.86, 1.42, 1.50


def bevel_box(bm, cx, cy, cz, sx, sy, sz, bevel=0.0):
    """A box centred at (cx, cy, cz) with full sizes (sx, sy, sz), Blender Z up."""
    res = bmesh.ops.create_cube(bm, size=1.0)
    vs = res['verts']
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=vs)
    bmesh.ops.translate(bm, vec=(cx, cy, cz), verts=vs)
    if bevel:
        edges = list({e for v in vs for e in v.link_edges})
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=1, affect='EDGES', profile=0.5)
    return vs


def taper(bm, z0, z1, r0x, r0y, r1x, r1y, cx=0.0, cy=0.0, segs=8):
    """An elliptical frustum from z0 to z1 with capped ends."""
    ring = lambda z, rx, ry: [bm.verts.new((cx + rx * math.cos(2 * math.pi * i / segs),
                                            cy + ry * math.sin(2 * math.pi * i / segs), z)) for i in range(segs)]
    a, b = ring(z0, r0x, r0y), ring(z1, r1x, r1y)
    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(list(reversed(a)))
    bm.faces.new(b)


def sphere(bm, cx, cy, cz, r, sx=1.0, sy=1.0, sz=1.0, cut=None):
    res = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=7, radius=r)
    vs = res['verts']
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=vs)
    bmesh.ops.translate(bm, vec=(cx, cy, cz), verts=vs)
    if cut is not None:  # keep the part above z = cut (a hair cap)
        bmesh.ops.delete(bm, geom=[v for v in vs if v.co.z < cut - 1e-4], context='VERTS')
    return vs


def finish(name, bm):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = False
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    mat = bpy.data.materials.get('figure') or bpy.data.materials.new('figure')
    mat.diffuse_color = (1, 1, 1, 1)
    mesh.materials.append(mat)
    return obj


def parts():
    # Y is forward (Blender), Z up; the exporter turns this into three.js +Z forward, +Y up.
    bm = bmesh.new()  # student: fitted top over the hips
    taper(bm, HIP - 0.06, SHOULDER, 0.17, 0.11, 0.21, 0.12)
    taper(bm, SHOULDER, SHOULDER + 0.04, 0.21, 0.12, 0.07, 0.06)
    taper(bm, SHOULDER + 0.04, CHIN + 0.02, 0.055, 0.055, 0.05, 0.05)
    finish('torso_student', bm)

    bm = bmesh.new()  # professor: long coat, flared to the knee
    taper(bm, 0.50, HIP, 0.21, 0.14, 0.18, 0.12)
    taper(bm, HIP, SHOULDER, 0.18, 0.12, 0.225, 0.13)
    taper(bm, SHOULDER, SHOULDER + 0.04, 0.225, 0.13, 0.07, 0.06)
    taper(bm, SHOULDER + 0.04, CHIN + 0.02, 0.055, 0.055, 0.05, 0.05)
    finish('torso_prof', bm)

    bm = bmesh.new()
    bevel_box(bm, 0, -0.19, 1.13, 0.30, 0.16, 0.40, bevel=0.03)
    finish('backpack', bm)

    bm = bmesh.new()  # in the arm's frame: shoulder at the origin, hand at -0.62
    bevel_box(bm, 0, 0.04, -0.75, 0.07, 0.36, 0.26, bevel=0.015)
    bevel_box(bm, 0, 0.04, -0.60, 0.02, 0.12, 0.05)
    finish('briefcase', bm)

    bm = bmesh.new()
    sphere(bm, 0, 0.01, CHIN + 0.12, 0.115, sy=1.05, sz=1.12)
    finish('head', bm)

    bm = bmesh.new()
    sphere(bm, 0, -0.005, CHIN + 0.125, 0.123, sy=1.08, sz=1.12, cut=CHIN + 0.13)
    finish('hair', bm)

    bm = bmesh.new()  # hip at the origin
    taper(bm, -HIP + 0.07, 0, 0.055, 0.06, 0.085, 0.09)
    bevel_box(bm, 0, 0.04, -HIP + 0.04, 0.10, 0.24, 0.08, bevel=0.02)  # shoe
    finish('leg', bm)

    bm = bmesh.new()  # shoulder at the origin
    taper(bm, -0.56, 0, 0.04, 0.045, 0.055, 0.06)
    sphere(bm, 0, 0.0, -0.61, 0.05)  # hand
    finish('arm', bm)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    parts()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT), export_format='GLB', export_normals=False,
                              export_texcoords=False, export_apply=True, export_yup=True)
    tris = {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.context.scene.objects}
    print(json.dumps({'blender': bpy.app.version_string, 'parts': tris, 'triangles': sum(tris.values())}))


if __name__ == '__main__':
    main()
