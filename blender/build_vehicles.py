"""Low-poly street furniture and traffic for the web app (illustrative).

Parts the page instances; each fits a simple frame so the browser can place it:

  car_body, car_glass, car_wheels, car_head, car_tail   a small sedan, 4.4 m long,
                                                        nose toward -Y (three.js -Z)
  bike, rider, rider_head                               a bicycle and a seated rider
  bench_wood, bench_frame                               a park bench, seat facing -Y

Every part is white; the page colours each instance. Car lights are separate so
they can glow at night. Run:
  .venv/bin/python blender/build_vehicles.py   -> build/blender/campus-vehicles.glb
"""
import json, math, pathlib

import bpy  # must come before bmesh when running as the pip module
import bmesh

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'build/blender/campus-vehicles.glb'


def box(bm, cx, cy, cz, sx, sy, sz, bevel=0.0):
    vs = bmesh.ops.create_cube(bm, size=1.0)['verts']
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=vs)
    bmesh.ops.translate(bm, vec=(cx, cy, cz), verts=vs)
    if bevel:
        edges = list({e for v in vs for e in v.link_edges})
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=1, affect='EDGES', profile=0.5)
    return vs


def wheel(bm, cx, cy, cz, r, w, segs=10, axis='x'):
    res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r, radius2=r, depth=w)
    vs = res['verts']
    rot = (0, math.pi / 2, 0) if axis == 'x' else (math.pi / 2, 0, 0)
    from mathutils import Euler
    bmesh.ops.rotate(bm, verts=vs, cent=(0, 0, 0), matrix=Euler(rot).to_matrix())
    bmesh.ops.translate(bm, vec=(cx, cy, cz), verts=vs)


def tube(bm, a, b, r=0.025, segs=5):
    """A thin bar from point a to point b (bike frame)."""
    from mathutils import Vector
    a, b = Vector(a), Vector(b)
    d = b - a
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r, radius2=r, depth=d.length)
    vs = res['verts']
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    bmesh.ops.rotate(bm, verts=vs, cent=(0, 0, 0), matrix=q.to_matrix())
    bmesh.ops.translate(bm, vec=(a + b) / 2, verts=vs)


def finish(name, bm):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    # Car: length along Y (front at -Y), width 1.8, Blender Z up.
    bm = bmesh.new()
    box(bm, 0, 0, 0.62, 1.78, 4.4, 0.62, bevel=0.12)       # lower body
    box(bm, 0, 0.25, 1.12, 1.56, 2.3, 0.5, bevel=0.1)      # cabin shell (glass inset below)
    finish('car_body', bm)
    bm = bmesh.new()
    box(bm, 0, 0.25, 1.13, 1.6, 2.1, 0.4)                  # glass band, slightly proud of the cabin
    finish('car_glass', bm)
    bm = bmesh.new()
    for x in (-0.82, 0.82):
        for y in (-1.38, 1.38):
            wheel(bm, x, y, 0.33, 0.33, 0.24)
    finish('car_wheels', bm)
    bm = bmesh.new()
    for x in (-0.6, 0.6):
        box(bm, x, -2.2, 0.72, 0.36, 0.04, 0.14)
    finish('car_head', bm)
    bm = bmesh.new()
    for x in (-0.65, 0.65):
        box(bm, x, 2.2, 0.75, 0.32, 0.04, 0.12)
    finish('car_tail', bm)

    # Bicycle: wheels in the YZ plane, front at -Y.
    bm = bmesh.new()
    for y in (-0.52, 0.52):
        wheel(bm, 0, y, 0.34, 0.34, 0.04, segs=12)
    for a, b in (((0, 0.52, 0.34), (0, 0.0, 0.42)), ((0, 0.0, 0.42), (0, -0.42, 0.85)), ((0, 0.52, 0.34), (0, 0.12, 0.88)),
                 ((0, 0.12, 0.88), (0, -0.42, 0.85)), ((0, 0.0, 0.42), (0, 0.12, 0.88)), ((0, -0.42, 0.85), (0, -0.52, 0.34)),
                 ((-0.25, -0.46, 1.0), (0.25, -0.46, 1.0)), ((0, -0.42, 0.85), (0, -0.46, 1.0))):
        tube(bm, a, b)
    box(bm, 0, 0.12, 0.92, 0.12, 0.24, 0.05)               # saddle
    finish('bike', bm)
    bm = bmesh.new()  # rider: hips on the saddle, leaning toward the bars
    box(bm, 0, 0.1, 1.28, 0.36, 0.24, 0.62, bevel=0.06)    # torso
    tube(bm, (-0.16, 0.02, 1.5), (-0.24, -0.44, 1.02), r=0.045)   # arms to the bars
    tube(bm, (0.16, 0.02, 1.5), (0.24, -0.44, 1.02), r=0.045)
    tube(bm, (-0.1, 0.12, 0.96), (-0.1, -0.12, 0.62), r=0.06)     # legs to the pedals
    tube(bm, (0.1, 0.12, 0.96), (0.1, 0.05, 0.42), r=0.06)
    finish('rider', bm)
    bm = bmesh.new()
    res = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=7, radius=0.12)
    bmesh.ops.translate(bm, vec=(0, -0.05, 1.72), verts=res['verts'])
    finish('rider_head', bm)

    # Bench: 1.8 m long along X, seat facing -Y.
    bm = bmesh.new()
    for i in range(3):
        box(bm, 0, -0.05 + i * 0.14, 0.45, 1.8, 0.11, 0.04)    # seat slats
    for i in range(2):
        box(bm, 0, 0.34, 0.62 + i * 0.15, 1.8, 0.04, 0.1)      # back slats
    finish('bench_wood', bm)
    bm = bmesh.new()
    for x in (-0.75, 0.75):
        box(bm, x, 0.08, 0.22, 0.06, 0.5, 0.44)
        box(bm, x, 0.33, 0.62, 0.05, 0.05, 0.4)
    finish('bench_frame', bm)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT), export_format='GLB', export_normals=False,
                              export_texcoords=False, export_materials='NONE', export_apply=True, export_yup=True)
    tris = {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.context.scene.objects}
    print(json.dumps({'blender': bpy.app.version_string, 'parts': tris, 'triangles': sum(tris.values())}))


if __name__ == '__main__':
    main()
