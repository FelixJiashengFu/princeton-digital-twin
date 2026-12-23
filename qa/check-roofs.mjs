// Checks that every roof triangle in the packed GLB faces up (v1.4.1 fix:
// the hipped roofs were wound downwards, so browsers culled them).
// Run from the repository root after `cd tools && npm install`.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';

await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read('dist/models/campus-buildings.glb');
let total = 0, down = 0, downArea = 0; const big = [];
for (const node of doc.getRoot().listNodes()) {
  const mesh = node.getMesh(); if (!mesh) continue;
  const m = node.getWorldMatrix();
  for (const prim of mesh.listPrimitives()) {
    if (!/roof/i.test(prim.getMaterial()?.getName() || '')) continue;
    const pos = prim.getAttribute('POSITION'), idx = prim.getIndices();
    const p = i => { const a = pos.getElement(i, []);
      return [0, 1, 2].map(r => m[r] * a[0] + m[4 + r] * a[1] + m[8 + r] * a[2] + m[12 + r]); };
    for (let t = 0; t < idx.getCount(); t += 3) {
      const [a, b, c] = [0, 1, 2].map(k => p(idx.getScalar(t + k)));
      const u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const area = Math.hypot(...n) / 2;
      total++;
      if (n[1] < 0 && area > 0.01) { down++; downArea += area; big.push([+area.toFixed(3), +(n[1] / area / 2).toFixed(3)]); }   // glTF is Y-up
    }
  }
}
big.sort((a, b) => b[0] - a[0]); if (process.env.DEBUG) console.log(big.slice(0, 12));
console.log(`roof triangles ${total}, facing down ${down} (${downArea.toFixed(1)} m²)`);
// 16-bit position quantization can tip a near-vertical sliver of a few dm² over;
// anything bigger means a roof is wound the wrong way and will vanish in browsers.
if (!total || big.some(([a]) => a > 0.25) || downArea > 1) { console.error('✗ roof triangles face down'); process.exit(1); }
console.log('✓ roofs face up');
