// Build only when updating Planck. Run in a temporary directory with
// planck@1.4.2 and esbuild@0.28.2 installed, passing this script's full path.
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
const require = createRequire(resolve('package.json'))
const { buildSync } = require('esbuild')
const packageFile = resolve(require.resolve('planck'), '../../package.json')
const version = JSON.parse(readFileSync(packageFile, 'utf8')).version
if (version !== '1.4.2') throw Error('Unexpected Planck version')
const { outputFiles } = buildSync({
  stdin: {
    contents: "export { World, Vec2, Box, Circle, Polygon } from 'planck'",
    resolveDir: process.cwd(),
  },
  banner: {
    js: `/*! planck ${version} | MIT (c) Erin Catto, Ali Shakiba | see planck-LICENSE.txt */
import {simSin,simCos} from '../premiere/angles.js?v=6'`,
  },
  define: { 'Math.sin': 'simSin', 'Math.cos': 'simCos' },
  bundle: true,
  format: 'esm',
  minify: true,
  target: 'es2020',
  write: false,
})
const out = (file) => new URL('../games/vendor/' + file, import.meta.url)
const clean = (s) => s.replace(/[ \t]+$/gm, '')
writeFileSync(out('planck.js'), clean(outputFiles[0].text))
writeFileSync(
  out('planck-LICENSE.txt'),
  clean(readFileSync(resolve(packageFile, '../LICENSE.txt'), 'utf8')),
)
