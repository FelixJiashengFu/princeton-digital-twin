// Finds places where parts of the model pass through each other ("clipping"):
// trees, lamps and windows inside buildings, overlapping building footprints,
// roofs reaching into a neighbour, and flat ground layers at the same height.
//   node qa/audit-clipping.mjs   (CHROMIUM_PATH / CHROMIUM_ARGS as for verify-v3.mjs)
// Prints counts as JSON; exits 1 if any count is above its limit (see LIMITS).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const launch = process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH, args: (process.env.CHROMIUM_ARGS || '').split(' ').filter(Boolean) }
  : {};
const browser = await chromium.launch(launch);
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(pathToFileURL(root + 'index.html').href + (process.argv[2] || ''), { waitUntil: 'load' });
await page.waitForFunction(() => window.__atlas?.state.ready && window.__atlas.state.blender !== undefined, null, { timeout: 60000 });
await page.waitForTimeout(1500);
const r = await page.evaluate(() => {
  const A = window.__atlas, D = A.data, THREE = window.THREE;
  const pin = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > p[1]) !== (zj > p[1]) && p[0] < (xj - xi) * (p[1] - zi) / (zj - zi) + xi) c = !c; } return c; };
  const inside = (p, b) => pin(p, b.outer) && !b.holes.some(h => pin(p, h));
  const segD = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); };
  const edgeD = (p, b) => { let d = Infinity; for (const ring of [b.outer, ...b.holes]) for (let i = 0; i < ring.length; i++) d = Math.min(d, segD(p, ring[i], ring[(i + 1) % ring.length])); return d; };
  // spatial hash of buildings
  const cell = 40, grid = new Map(), key = (x, z) => Math.floor(x / cell) + ',' + Math.floor(z / cell);
  for (const b of D.buildings) { const xs = b.outer.map(p => p[0]), zs = b.outer.map(p => p[1]); b._box = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    for (let x = Math.floor(b._box[0] / cell); x <= Math.floor(b._box[2] / cell); x++) for (let z = Math.floor(b._box[1] / cell); z <= Math.floor(b._box[3] / cell); z++) { const k = x + ',' + z; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(b); } }
  const near = (x, z, m = 0) => { const s = new Set(); for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) for (const b of grid.get(key(x + dx * cell, z + dz * cell)) || []) if (x >= b._box[0] - m && x <= b._box[2] + m && z >= b._box[1] - m && z <= b._box[3] + m) s.add(b); return [...s]; };
  const top = b => A.meshes.get(b.id)?.geometry.boundingBox?.max.y ?? b.height;
  const out = {}, ex = {};
  const note = (k, v) => { out[k] = (out[k] || 0) + 1; if ((ex[k] ||= []).length < 5) ex[k].push(v); };
  // trees: trunk inside a building, or crown reaching into one
  const m = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  for (const crowns of A.crownMeshes ? Object.values(A.crownMeshes) : [A.crowns]) for (let i = 0; i < crowns.count; i++) { crowns.getMatrixAt(i, m); m.decompose(pos, q, sc); const p = [pos.x, pos.z], rad = sc.x, low = pos.y - sc.y;
    for (const b of near(p[0], p[1], rad)) { if (inside(p, b)) { note('treeInBuilding', b.id); break; } if (edgeD(p, b) < rad * .8 && low < top(b)) { note('crownIntoBuilding', b.id); break; } } }
  // lamps
  const post = A.lamps?.children[0];
  if (post) for (let i = 0; i < post.count; i++) { post.getMatrixAt(i, m); pos.setFromMatrixPosition(m); const p = [pos.x, pos.z]; for (const b of near(p[0], p[1], 1)) if (inside(p, b) || edgeD(p, b) < .5) { note('lampInBuilding', b.id); break; } }
  // windows: centre inside another building that is taller than the window
  const w = A.windows, owner = []; for (const [id, [s0, n]] of A.windowRanges) for (let i = s0; i < s0 + n; i++) owner[i] = id;
  for (let i = 0; i < w.count; i++) { w.getMatrixAt(i, m); m.decompose(pos, q, sc); if (sc.x === 0) continue; const nrm = new THREE.Vector3(0, 0, 1).applyQuaternion(q), own = D.buildings.find(b => b.id === owner[i]);
    // the outward side is the one outside the window's own building
    const sides = [1, -1].map(s => [pos.x + nrm.x * .6 * s, pos.z + nrm.z * .6 * s]).filter(p => !own || !inside(p, own));
    for (const p of sides) for (const b of near(p[0], p[1])) if (b !== own && inside(p, b) && pos.y - .85 < b.height) { note('windowIntoNeighbour', b.id); break; } }
  // building footprints overlapping (coplanar walls and caps fight)
  const seen = new Set();
  for (const a of D.buildings) for (const b of near((a._box[0] + a._box[2]) / 2, (a._box[1] + a._box[3]) / 2, Math.max(a._box[2] - a._box[0], a._box[3] - a._box[1]))) {
    if (a === b || seen.has(b.id + a.id)) continue; seen.add(a.id + b.id);
    const vin = a.outer.filter(p => inside(p, b) && edgeD(p, b) > .3).length + b.outer.filter(p => inside(p, a) && edgeD(p, a) > .3).length;
    if (vin) { note('footprintOverlap', a.id + '/' + b.id); if (Math.abs(top(a) - top(b)) < .2) note('coplanarTops', a.id + '/' + b.id); } }
  // roofs reaching into a neighbour: a roof vertex over another footprint, below that building's top
  for (const a of D.buildings) { const g = A.meshes.get(a.id)?.userData.blenderGeo; if (!g) continue; const p = g.attributes.position, roofEnd = g.groups[0].count;
    let hit = null; for (let i = 0; i < roofEnd && !hit; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < a.height + .05) { if (!inside([x, z], a) && edgeD([x, z], a) > .05) for (const b of near(x, z)) if (b !== a && inside([x, z], b) && edgeD([x, z], b) > .4 && y < top(b) - .05) { hit = b.id; break; } continue; }
      for (const b of near(x, z)) if (b !== a && inside([x, z], b) && edgeD([x, z], b) > .4 && y < top(b) - .05) { hit = b.id; break; } }
    if (hit) note('roofIntoNeighbour', a.id + '>' + hit); }
  // flat ground layers that share a height and overlap in plan
  const flats = []; A.scene?.traverse?.(o => { if (o.isMesh && o.geometry.type === 'ShapeGeometry') flats.push(o); });
  out.flatLayers = flats.length; out.flatHeights = [...new Set(flats.map(o => o.position.y.toFixed(3)))].length;
  // road strips: car roads, service roads and footpaths each sit at their own height (no fighting where they overlap)
  let roadYs = new Set(); A.scene?.traverse?.(o => { if (o.isMesh && o.material?.vertexColors && o.geometry.attributes.color && !o.isInstancedMesh) { const p = o.geometry.attributes.position; let flat = true; for (let i = 0; i < p.count && flat; i += 97) flat = p.getY(i) < .3; if (flat) for (let i = 0; i < p.count; i += 7) roadYs.add(p.getY(i).toFixed(3)); } });
  out.roadHeights = roadYs.size;
  // small islands between streets are painted as road: nothing should stand on them
  const isl = A.roadIslands || []; out.roadIslands = isl.length; out.onIsland = 0;
  const inIsl = (x, z) => isl.some(P => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; });
  for (const crowns of A.crownMeshes ? Object.values(A.crownMeshes) : [A.crowns]) for (let i = 0; i < crowns.count; i++) { crowns.getMatrixAt(i, m); pos.setFromMatrixPosition(m); if (inIsl(pos.x, pos.z)) { out.onIsland++; note('onIsland', 'tree' + i); } }
  for (const b of A.traffic?.benches || []) if (inIsl(b.x, b.z)) { out.onIsland++; note('onIsland', 'bench'); }
  if (post) for (let i = 0; i < post.count; i++) { post.getMatrixAt(i, m); pos.setFromMatrixPosition(m); if (inIsl(pos.x, pos.z)) { out.onIsland++; note('onIsland', 'lamp' + i); } }
  out.near = A.camera.near; out.far = A.camera.far;
  return { out, ex };
});
const LIMITS = { coplanarTops: 0, treeInBuilding: 0, crownIntoBuilding: 0, lampInBuilding: 0, windowIntoNeighbour: 0, roofIntoNeighbour: 0 };
console.log(JSON.stringify(r.out, null, 1));
for (const [k, v] of Object.entries(r.ex)) console.log(k, v.join(' '));
const bad = Object.entries(LIMITS).filter(([k, n]) => (r.out[k] || 0) > n);
// Overlapping ground layers of different kinds must not share one height, and the
// near plane must follow the orbit distance (depth precision on phones and tablets).
if (r.out.flatHeights < 5) bad.push(['flatHeights']);
if (r.out.near < 1) bad.push(['near']);
if (r.out.roadHeights < 3) bad.push(['roadHeights']);
if (r.out.roadIslands < 10 || r.out.onIsland) bad.push(['roadIslands']);
if (errors.length) console.log('page errors:', errors);
await browser.close();
console.log(bad.length ? '✗ ' + bad.map(([k]) => k).join(', ') : '✓ no clipping found');
process.exit(bad.length || errors.length ? 1 : 0);
