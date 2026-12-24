// Pack the Blender output for the web page. Run from the repository root after
// blender/build_models.py and blender/bake_ground_ao.py:
//   node tools/pack-models.mjs
// Writes dist/models/campus-buildings.glb (meshopt-compressed, quantised),
// dist/models/ground-ao.webp, and dist/campus-models.js, which build.py inlines.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, prune, quantize } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const at = p => new URL(p, root);
const report = JSON.parse(readFileSync(at('build/blender/roofs.json'), 'utf8'));
const data = JSON.parse(readFileSync(at('dist/campus-data.json'), 'utf8'));
const version = readFileSync(at('VERSION'), 'utf8').trim();

await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(at('build/blender/campus-raw.glb').pathname);

// Building indices are whole numbers below 65536: store them exactly as uint16.
let triangles = 0;
for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
  const bid = prim.getAttribute('_BID');
  if (!bid) throw new Error('primitive without _BID');
  const src = bid.getArray(), out = new Uint16Array(src.length);
  for (let i = 0; i < src.length; i++) {
    const v = Math.round(src[i]);
    if (Math.abs(v - src[i]) > 1e-3 || v < 0 || v >= data.buildings.length) throw new Error(`bad _BID ${src[i]}`);
    out[i] = v;
  }
  bid.setArray(out);
  triangles += prim.getIndices().getCount() / 3;
}
doc.getRoot().getAsset().generator = `Blender ${report.blender} (blender/build_models.py) + glTF-Transform`;
doc.getRoot().getAsset().copyright = '© OpenStreetMap contributors, ODbL 1.0. Roof forms are illustrative.';
await doc.transform(dedup(), prune(), quantize({ pattern: /^POSITION$/, quantizePosition: 16 }));
doc.createExtension(EXTMeshoptCompression).setRequired(true)
  .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
mkdirSync(at('dist/models'), { recursive: true });
const glb = await io.writeBinary(doc);
writeFileSync(at('dist/models/campus-buildings.glb'), glb);

// Cars, bicycles and benches (blender/build_vehicles.py).
const vehicles = await io.read(at('build/blender/campus-vehicles.glb').pathname);
vehicles.getRoot().getAsset().generator = `Blender ${report.blender} (blender/build_vehicles.py) + glTF-Transform`;
await vehicles.transform(dedup(), prune());
vehicles.createExtension(EXTMeshoptCompression).setRequired(true)
  .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const vehiclesGlb = await io.writeBinary(vehicles);
writeFileSync(at('dist/models/campus-vehicles.glb'), vehiclesGlb);

// Tree crowns (blender/build_trees.py): three shapes the page instances.
const trees = await io.read(at('build/blender/campus-trees.glb').pathname);
trees.getRoot().getAsset().generator = `Blender ${report.blender} (blender/build_trees.py) + glTF-Transform`;
await trees.transform(dedup(), prune());
trees.createExtension(EXTMeshoptCompression).setRequired(true)
  .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const treesGlb = await io.writeBinary(trees);
writeFileSync(at('dist/models/campus-trees.glb'), treesGlb);

// Campus figures (blender/build_people.py): eight small parts the page instances.
const people = await io.read(at('build/blender/campus-people.glb').pathname);
people.getRoot().getAsset().generator = `Blender ${report.blender} (blender/build_people.py) + glTF-Transform`;
await people.transform(dedup(), prune(), quantize({ pattern: /^POSITION$/, quantizePosition: 14 }));
people.createExtension(EXTMeshoptCompression).setRequired(true)
  .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const peopleGlb = await io.writeBinary(people);
writeFileSync(at('dist/models/campus-people.glb'), peopleGlb);

const ao = await sharp(readFileSync(at('build/blender/ground-ao.png'))).greyscale()
  .webp({ quality: 72, effort: 6 }).toBuffer();
writeFileSync(at('dist/models/ground-ao.webp'), ao);

// Roof form per building, so the detail panel can say which roof is illustrative.
const code = { flat: 'f', hip: 'h', gable: 'g', hipped: 'p' };
const roofs = {};
for (const [id, r] of Object.entries(report.byBuilding)) if (r.kind !== 'flat') roofs[id] = [code[r.kind], r.rise];
// Buildings dropped under a coplanar neighbour's top (see lowered_heights in build_models.py).
const lowered = {};
for (const [id, r] of Object.entries(report.byBuilding)) if (r.lowered) lowered[id] = r.lowered;
const models = {
  version, generator: doc.getRoot().getAsset().generator, bounds: data.bounds,
  counts: report.roofs, triangles, roofs, lowered,
  buildings: Buffer.from(glb).toString('base64'),
  people: Buffer.from(peopleGlb).toString('base64'),
  trees: Buffer.from(treesGlb).toString('base64'),
  vehicles: Buffer.from(vehiclesGlb).toString('base64'),
  groundAO: 'data:image/webp;base64,' + ao.toString('base64'),
};
writeFileSync(at('dist/campus-models.js'), 'window.CAMPUS_MODELS=' + JSON.stringify(models) + ';\n');
console.log(JSON.stringify({ glbBytes: glb.byteLength, peopleBytes: peopleGlb.byteLength, treesBytes: treesGlb.byteLength, vehiclesBytes: vehiclesGlb.byteLength, aoBytes: ao.length, triangles, roofs: report.roofs,
  jsBytes: readFileSync(at('dist/campus-models.js')).length }));
