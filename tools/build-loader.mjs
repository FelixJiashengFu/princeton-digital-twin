// Bundle three.js's GLTFLoader (0.160.1, MIT) and the meshoptimizer decoder (MIT)
// into one classic script that uses the global THREE from three.min.js:
//   node tools/build-loader.mjs   ->  dist/vendor/gltf-loader.min.js
// Licence texts go to dist/vendor/MESHOPTIMIZER-LICENSE.txt; three's is THREE-LICENSE.txt.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const three = JSON.parse(readFileSync(new URL('node_modules/three/package.json', import.meta.url))).version;
const meshopt = JSON.parse(readFileSync(new URL('node_modules/meshoptimizer/package.json', import.meta.url))).version;
if (three !== '0.160.1') throw new Error(`three ${three} does not match dist/vendor/three.min.js (0.160.1)`);

const result = await build({
  stdin: {
    contents: `import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
window.THREE_ADDONS = { GLTFLoader, MeshoptDecoder, mergeGeometries };`,
    resolveDir: new URL('.', import.meta.url).pathname,
  },
  bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'none',
  plugins: [{
    name: 'global-three',
    setup(b) {
      b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', namespace: 'global-three' }));
      b.onLoad({ filter: /.*/, namespace: 'global-three' }, () => ({ contents: 'module.exports = window.THREE;', loader: 'js' }));
    },
  }],
});
const banner = `/* GLTFLoader + BufferGeometryUtils.mergeGeometries from three.js ${three} (MIT, see THREE-LICENSE.txt); MeshoptDecoder from meshoptimizer ${meshopt} (MIT, see MESHOPTIMIZER-LICENSE.txt). Bundled by tools/build-loader.mjs. */\n`;
writeFileSync(new URL('dist/vendor/gltf-loader.min.js', root), banner + result.outputFiles[0].text);
copyFileSync(new URL('node_modules/meshoptimizer/LICENSE.md', import.meta.url), new URL('dist/vendor/MESHOPTIMIZER-LICENSE.txt', root));
console.log('dist/vendor/gltf-loader.min.js', result.outputFiles[0].text.length, 'bytes');
