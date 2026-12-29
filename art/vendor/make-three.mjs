// Makes three.min.js: only the parts of Three.js the art modules use, as one plain script that sets a global THREE.
// Run it again only when a module needs another class. It needs terser, which the project does not install:
//   node art/vendor/make-three.mjs <path to a terser package folder>
import { readFileSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const { minify } = createRequire(import.meta.url)(process.argv[2]);
const USE = 'Scene Group Mesh LineSegments Color Vector2 Vector3 Matrix4 Euler Quaternion Raycaster OrthographicCamera WebGLRenderer BufferGeometry Float32BufferAttribute BoxGeometry CylinderGeometry SphereGeometry IcosahedronGeometry TorusGeometry LatheGeometry CircleGeometry PlaneGeometry EdgesGeometry MeshStandardMaterial MeshLambertMaterial MeshBasicMaterial LineBasicMaterial HemisphereLight DirectionalLight PointLight PCFShadowMap PCFSoftShadowMap SRGBColorSpace NoToneMapping ACESFilmicToneMapping AgXToneMapping NeutralToneMapping AdditiveBlending DoubleSide CanvasTexture'.split(' ');
const read = f => readFileSync(new URL('../../node_modules/three/build/' + f, import.meta.url), 'utf8');
const strip = s => s.replace(/^import \{[^\n]*\} from '\.\/three\.core\.js';$/m, '').replace(/^export \{[^\n]*$/gm, '');
const core = strip(read('three.core.js')); let main = strip(read('three.module.js'));
// Both files have private top-level names of their own. Rename the ones that clash, so that everything can share one scope and unused parts drop out.
const tops = s => new Set([...s.matchAll(/^(?:const|let|var|class|function)\s+([\w$]+)/gm)].map(m => m[1])), inCore = tops(core);
main = main.replace(/(?<![\w$.])[A-Za-z_$][\w$]*/g, (clash => n => clash.has(n) ? n + '_m' : n)(new Set([...tops(main)].filter(n => inCore.has(n)))));
const src = '(()=>{' + core + '\n' + main + '\nglobalThis.THREE={' + USE.join(',') + '};})();';
const out = await minify(src, { ecma: 2020, compress: { passes: 3, pure_getters: true }, mangle: true, format: { comments: false } });
const text = '/* Three.js, copyright 2010-2026 Three.js authors, MIT licence. Reduced to what this project uses. */\n' + out.code.replace(/<\/script/g, '<\\/script');
writeFileSync(new URL('three.min.js', import.meta.url), text); console.log((text.length / 1024).toFixed(0) + ' KB');
