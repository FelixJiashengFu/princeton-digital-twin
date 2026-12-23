"""Generate illustrative building massing (walls + roofs) for Princeton Atlas in Blender.

Run with the official Blender Python module (pip install bpy, Python 3.11):
    python blender/build_models.py                 # writes build/blender/campus-raw.glb
or with a Blender install:
    blender -b -P blender/build_models.py

Input is the derived OpenStreetMap dataset dist/campus-data.json (ODbL). Nothing
else is read: no third-party models, textures or imagery.

What this adds, and what it does not claim
------------------------------------------
campus-data.json holds footprints and body heights only; it keeps no roof:shape
or roof:height tags, so every roof made here is ILLUSTRATIVE. The rules below choose a
plausible form from the footprint and the building type, so the campus reads as
the pitched-roof collegiate townscape it is, instead of 953 flat prisms:

  * simple near-rectangular footprints  -> hip roof, or a gable when long and thin
  * other pitched-roof candidates       -> hipped roof over the whole footprint,
                                           courtyards included (distance-to-wall
                                           surface, flat crown on very wide plans)
  * buildings with an official completion year of 1950 or later, garages,
    canopies, retail and large footprints -> flat roof (plain extrusion)

The wall height is still the body height in campus-data.json, so the detail
panel ("主体高度") stays true; roofs sit on top of it.

Output: one mesh, two materials (roof, wall), and a per-vertex "_bid" attribute
holding the building's index in campus-data.json. The web app splits it back into
one mesh per building, so picking, colouring and the time machine keep working.
"""
import json, math, pathlib, sys

import bpy  # must come before bmesh when running as the pip module
import bmesh
import shapely
from shapely import constrained_delaunay_triangles, make_valid
from shapely.geometry import Polygon
from shapely.strtree import STRtree

ROOT = pathlib.Path(__file__).resolve().parents[1]
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = pathlib.Path(argv[0]) if argv else ROOT / 'build/blender/campus-raw.glb'
REPORT = OUT.with_name('roofs.json')

data = json.loads((ROOT / 'dist/campus-data.json').read_text(encoding='utf-8'))
history = json.loads((ROOT / 'source/history.json').read_text(encoding='utf-8'))
official_year = {b['id']: b['year'] for b in history['buildings']}

PITCH = math.radians(40)  # collegiate gothic slate roofs are steep
RISE_CAP = 6.5            # wider plans get a flat crown above this rise
STEP = 1.6                # contour spacing of the hipped roof, metres
FLAT_TYPES = {'garage', 'roof', 'retail', 'stadium', 'storage_tank', 'industrial', 'utility',
              'train_station', 'construction', 'shed', 'pavilion'}
HOUSE_TYPES = {'house', 'detached', 'residential', 'apartments', 'Appartment', 'semidetached_house'}


def to_bl(p):
    """campus-data (x east, z south) -> Blender (x east, y north)."""
    return (p[0], -p[1])


def signed_area(ring):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:] + ring[:1])) / 2


def oriented(ring, ccw):
    r = [to_bl(p) for p in ring]
    return r if (signed_area(r) > 0) == ccw else r[::-1]


def min_rect(ring):
    best = None
    for i in range(len(ring)):
        a, b = ring[i], ring[(i + 1) % len(ring)]
        ang = math.atan2(b[1] - a[1], b[0] - a[0])
        c, s = math.cos(ang), math.sin(ang)
        xs = [p[0] * c + p[1] * s for p in ring]
        ys = [-p[0] * s + p[1] * c for p in ring]
        lo, hi, bot, top = min(xs), max(xs), min(ys), max(ys)
        area = (hi - lo) * (top - bot)
        if best is None or area < best['area']:
            cx, cy = (lo + hi) / 2, (bot + top) / 2
            best = dict(area=area, ang=ang, cx=cx * c - cy * s, cy=cx * s + cy * c, w=hi - lo, d=top - bot)
    if best['w'] < best['d']:
        best['w'], best['d'] = best['d'], best['w']
        best['ang'] += math.pi / 2
    return best


def point_in(pt, ring):
    x, y = pt
    inside = False
    for (ax, ay), (bx, by) in zip(ring, ring[1:] + ring[:1]):
        if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax:
            inside = not inside
    return inside


def roof_plan(b, outer_bl):
    """Pick an illustrative roof form for one building."""
    year = official_year.get(b['id'])
    perimeter = sum(math.dist(a, c) for a, c in zip(outer_bl, outer_bl[1:] + outer_bl[:1]))
    width = 2 * b['area'] / perimeter if perimeter else 0  # mean width of a bar-like plan
    if b['height'] < 3.5 or b['type'] in FLAT_TYPES or (year and year >= 1950) or b['area'] > 9000:
        return dict(kind='flat', width=width)
    r = min_rect(outer_bl)
    fill = b['area'] / r['area'] if r['area'] else 0
    if not b['holes'] and fill >= 0.86 and 4 <= r['d'] <= 26:
        kind = 'gable' if r['w'] / r['d'] >= 1.6 and b['type'] not in HOUSE_TYPES else 'hip'
        return dict(kind=kind, rect=r, rise=min(8.5, r['d'] / 2 * math.tan(PITCH)), width=width)
    return dict(kind='hipped', width=width)


def add_body(bm, rings, h, bid, layer, cap=True):
    """Vertical walls for every ring and an upward top cap. Returns cap faces."""
    top_edges = []
    for ring in rings:
        n = len(ring)
        bottom = [bm.verts.new((x, y, 0.0)) for x, y in ring]
        top = [bm.verts.new((x, y, h)) for x, y in ring]
        for v in bottom + top:
            v[layer] = bid
        for i in range(n):
            j = (i + 1) % n
            f = bm.faces.new((bottom[i], bottom[j], top[j], top[i]))
            f.material_index = 1
            top_edges.append(bm.edges.get((top[i], top[j])) or bm.edges.new((top[i], top[j])))
    if not cap:
        return []
    res = bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=top_edges, normal=(0, 0, 1))
    caps = [g for g in res['geom'] if isinstance(g, bmesh.types.BMFace)]
    for f in caps:
        f.material_index = 0
        f.normal_update()  # bmesh does not compute a new face\'s normal
        if f.normal.z < 0:
            f.normal_flip()
    return caps


def add_rect_roof(bm, plan, h, bid, layer):
    """Hip or gable roof on the footprint's minimum-area rectangle."""
    r, rise = plan['rect'], plan['rise']
    c, s = math.cos(r['ang']), math.sin(r['ang'])
    W, D = r['w'] / 2 + 0.35, r['d'] / 2 + 0.35  # small overhang at the eaves
    ridge = W if plan['kind'] == 'gable' else max(0.0, W - D)
    def P(u, v, z):
        vert = bm.verts.new((r['cx'] + u * c - v * s, r['cy'] + u * s + v * c, z))
        vert[layer] = bid
        return vert
    e = [P(-W, -D, h), P(W, -D, h), P(W, D, h), P(-W, D, h)]
    k0, k1 = P(-ridge, 0, h + rise), P(ridge, 0, h + rise)
    slopes = [(e[0], e[1], k1, k0), (e[2], e[3], k0, k1)]
    ends = [((e[1], e[2], k1), (c, s)), ((e[3], e[0], k0), (-c, -s))]
    if ridge == 0:  # square plan: a pyramid, the two ridge points coincide
        slopes = [(e[0], e[1], k0), (e[2], e[3], k0)]
        ends = [((e[1], e[2], k0), (c, s)), ((e[3], e[0], k0), (-c, -s))]
        bm.verts.remove(k1)
    for vs in slopes:
        f = bm.faces.new(vs)
        f.normal_update()  # bmesh does not compute a new face\'s normal
        if f.normal.z < 0:
            f.normal_flip()
        f.material_index = 0
    for vs, outward in ends:
        f = bm.faces.new(vs)
        if plan['kind'] == 'gable':
            f.normal_update()  # bmesh does not compute a new face\'s normal
            if f.normal.x * outward[0] + f.normal.y * outward[1] < 0:
                f.normal_flip()
            f.material_index = 1
        else:
            f.normal_update()  # bmesh does not compute a new face\'s normal
            if f.normal.z < 0:
                f.normal_flip()
            f.material_index = 0


def add_chimney(bm, plan, h, bid, layer, outer_bl):
    """A brick chimney on a house roof, a third of the way along the ridge and a
    little off it, rising 0.9 m above the ridge (illustrative). Returns False if the
    spot is not over the house's own footprint."""
    r, rise = plan['rect'], plan['rise']
    c, s = math.cos(r['ang']), math.sin(r['ang'])
    u, v = r['w'] * 0.22, r['d'] * 0.18
    x, y = r['cx'] + u * c - v * s, r['cy'] + u * s + v * c
    if not point_in((x, y), outer_bl):
        return False
    half = 0.32
    corners = [(-half, -half), (half, -half), (half, half), (-half, half)]
    ring = lambda z: [bm.verts.new((x + a * c - b * s, y + a * s + b * c, z)) for a, b in corners]
    lo, hi = ring(h + rise * 0.35), ring(h + rise + 0.9)
    for vv in lo + hi:
        vv[layer] = bid
    for i in range(4):
        j = (i + 1) % 4
        f = bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
        f.material_index = 1
    f = bm.faces.new(hi)
    f.material_index = 0
    return True


def hipped_roof(b, outer_bl, holes_bl, h):
    """Straight-skeleton-like hipped roof for any footprint, courtyards included.

    The roof height at a point is tan(PITCH) x its distance to the nearest wall,
    capped at RISE_CAP (wide plans get a flat crown, as large slate roofs do).
    Mitred inward offsets of the footprint (shapely) are the contour lines of that
    surface; each band between two contours is triangulated with a constrained
    Delaunay triangulation, then every vertex is lifted by its distance to the
    walls. Returns a list of triangles in Blender coordinates, or None.
    """
    poly = make_valid(Polygon(outer_bl, holes_bl))
    if poly.is_empty or poly.area < 12:
        return None
    walls = poly.boundary
    d_cap = RISE_CAP / math.tan(PITCH)
    for step in (STEP, STEP / 2, STEP / 4):  # narrow plans need finer contours
        contours, reached = [poly], 0.0
        while reached < d_cap - 1e-6:
            d = min(reached + step, d_cap)
            inner = poly.buffer(-d, join_style='mitre', mitre_limit=8).simplify(min(0.25, step / 4))
            if inner.is_empty or inner.area < 0.05:
                break
            contours.append(inner)
            reached = d
        if len(contours) > 1:
            break
    else:
        return None  # thinner than any contour step: keep it flat
    capped = reached >= d_cap - 1e-6  # wide plan: the innermost contour is a flat crown
    tris = []
    def lift(geom, flat=None):
        for t in getattr(constrained_delaunay_triangles(geom), 'geoms', []):
            pts = list(t.exterior.coords)[:3]
            if flat is not None:
                zs = [flat] * 3
            else:
                zs = shapely.distance(walls, shapely.points(pts))
                zs = [h + min(RISE_CAP, float(z) * math.tan(PITCH)) for z in zs]
            tris.append([(x, y, z) for (x, y), z in zip(pts, zs)])
    def parts(g):
        return [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > 0.001]
    for outer_c, inner_c in zip(contours, contours[1:] + [None]):
        band = outer_c if inner_c is None else outer_c.difference(inner_c)
        for part in parts(make_valid(band)):
            lift(part, flat=(h + RISE_CAP) if inner_c is None and capped else None)
    return tris or None


def add_triangles(bm, tris, bid, layer):
    for tri in tris:
        vs = [bm.verts.new(co) for co in tri]
        for v in vs:
            v[layer] = bid
        try:
            f = bm.faces.new(vs)
        except ValueError:
            continue
        f.normal_update()  # bmesh does not compute a new face\'s normal
        if f.normal.z < 0:
            f.normal_flip()
        f.material_index = 0


def neighbours():
    """Footprints in Blender coordinates and a spatial index, for the clipping rules below."""
    polys = []
    for b in data['buildings']:
        outer = oriented(b['outer'], True)
        polys.append(make_valid(Polygon(outer, [oriented(hh, False) for hh in b['holes']])))
    return polys, STRtree(polys)


def lowered_heights(polys, tree):
    """OSM sometimes maps one building inside another (a canopy over a garage, a
    building:part). When their tops are level the two caps share a plane and flicker
    in browsers, so the smaller one is dropped 0.35 m under the larger one's top."""
    low = {}
    for i, a in enumerate(polys):
        for j in tree.query(a):
            j = int(j)
            if j == i:
                continue
            bi, bj = data['buildings'][i], data['buildings'][j]
            if abs(bi['height'] - bj['height']) >= 0.5 or a.area > polys[j].area:
                continue
            if a.intersection(polys[j]).area > 1.0:
                low[i] = min(bi['height'], bj['height']) - 0.35
    return low


def containers(polys, tree):
    """Buildings whose footprint holds part of another mapped building (OSM maps
    some complexes both as a whole and by wing). A sloped roof on the whole would
    rise through the wing, so these keep a flat top."""
    out = set()
    for i, a in enumerate(polys):
        for j in tree.query(a):
            j = int(j)
            if j != i and polys[j].area < a.area and a.intersection(polys[j]).area > 1.0:
                out.add(i)
    return out


def rect_intrudes(plan, i, polys, tree):
    """True when a hip/gable roof on the minimum rectangle (with its eaves) would
    reach over a neighbouring footprint; such buildings get the contour roof,
    which stays inside their own walls."""
    r = plan['rect']
    c, s = math.cos(r['ang']), math.sin(r['ang'])
    W, D = r['w'] / 2 + 0.35, r['d'] / 2 + 0.35
    rect = Polygon([(r['cx'] + u * c - v * s, r['cy'] + u * s + v * c) for u, v in ((-W, -D), (W, -D), (W, D), (-W, D))])
    spill = rect.difference(polys[i])
    return any(int(j) != i and spill.intersection(polys[int(j)]).area > 0.5 for j in tree.query(spill))


def build():
    polys, tree = neighbours()
    low = lowered_heights(polys, tree)
    holds = containers(polys, tree)
    bm = bmesh.new()
    layer = bm.verts.layers.float.new('_bid')
    stats = {'flat': 0, 'hip': 0, 'gable': 0, 'hipped': 0, 'hipped_failed_flat': 0,
             'rect_to_contour': 0, 'lowered': len(low), 'flat_over_parts': 0, 'chimneys': 0}
    per_building = {}
    for index, b in enumerate(data['buildings']):
        outer_bl = oriented(b['outer'], True)
        holes_bl = [oriented(hh, False) for hh in b['holes']]
        plan = roof_plan(b, outer_bl)
        if index in holds and plan['kind'] != 'flat':
            plan, stats['flat_over_parts'] = dict(kind='flat', width=plan['width']), stats['flat_over_parts'] + 1
        if plan['kind'] in ('hip', 'gable') and rect_intrudes(plan, index, polys, tree):
            plan, stats['rect_to_contour'] = dict(kind='hipped', width=plan['width']), stats['rect_to_contour'] + 1
        h, kind = low.get(index, b['height']), plan['kind']
        roof = hipped_roof(b, outer_bl, holes_bl, h) if kind == 'hipped' else None
        if kind == 'hipped' and not roof:
            kind = 'hipped_failed_flat'
        add_body(bm, [outer_bl] + holes_bl, h, index, layer, cap=kind not in ('hipped',))
        if kind in ('hip', 'gable'):
            add_rect_roof(bm, plan, h, index, layer)
            if b['type'] in HOUSE_TYPES and plan['rise'] > 1.5 and add_chimney(bm, plan, h, index, layer, outer_bl):
                stats['chimneys'] += 1
            per_building[b['id']] = dict(kind=kind, rise=round(plan['rise'], 2))
        elif kind == 'hipped':
            add_triangles(bm, roof, index, layer)
            per_building[b['id']] = dict(kind='hipped', rise=round(max(z for t in roof for _, _, z in t) - h, 2))
        else:
            per_building[b['id']] = dict(kind='flat')
        if index in low:
            per_building[b['id']]['lowered'] = round(b['height'] - h, 2)
        stats[kind] += 1
    # Weld each building's roof to its walls, then let Blender merge coplanar
    # triangles (fewer triangles in the exported GLB, identical shape).
    # Weld per building only: neighbouring OSM buildings share wall vertices,
    # and welding across them would mix up which building a triangle belongs to.
    by_building = {}
    for v in bm.verts:
        by_building.setdefault(int(v[layer]), []).append(v)
    for verts in by_building.values():
        bmesh.ops.remove_doubles(bm, verts=verts, dist=0.01)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(0.5), verts=bm.verts, edges=bm.edges,
                             delimit={'MATERIAL'})
    # Triangulate here rather than in the exporter, so every roof triangle can be
    # checked: welding and merging can leave slivers wound the wrong way.
    bmesh.ops.dissolve_degenerate(bm, dist=0.005, edges=bm.edges)
    bmesh.ops.triangulate(bm, faces=bm.faces, quad_method='BEAUTY', ngon_method='BEAUTY')
    for f in bm.faces:
        f.normal_update()
        if f.material_index == 0 and f.normal.z < 0:
            f.normal_flip()
    return bm, stats, per_building


def material(name, rgb):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*rgb, 1)
    bsdf.inputs['Roughness'].default_value = 0.9
    return m


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bm, stats, per_building = build()
    mesh = bpy.data.meshes.new('campus_buildings')
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = False
    mesh.materials.append(material('roof', (0.33, 0.35, 0.31)))
    mesh.materials.append(material('wall', (0.78, 0.74, 0.64)))
    obj = bpy.data.objects.new('campus_buildings', mesh)
    obj['source'] = 'OpenStreetMap contributors, ODbL 1.0; roofs illustrative'
    bpy.context.scene.collection.objects.link(obj)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT), export_format='GLB', export_normals=False,
                              export_texcoords=False, export_attributes=True, export_extras=True,
                              export_apply=True, export_yup=True)
    report = dict(blender=bpy.app.version_string, buildings=len(data['buildings']), roofs=stats,
                  triangles=sum(len(p.vertices) - 2 for p in mesh.polygons), vertices=len(mesh.vertices),
                  byBuilding=per_building)
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding='utf-8')
    print(json.dumps({k: v for k, v in report.items() if k != 'byBuilding'}))


if __name__ == '__main__':
    main()
