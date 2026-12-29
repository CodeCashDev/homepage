// Optional offline build, independent of the GitHub Pages deployment.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const file = (name) => new URL('../../games/shiokaze/' + name, import.meta.url)
const read = (name, encoding = 'utf8') => readFileSync(file(name), encoding)
const { buildSync } = createRequire(resolve('package.json'))('esbuild')
const { outputFiles } = buildSync({
  entryPoints: [fileURLToPath(file('play.js'))],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2022',
  write: false,
})
const css = read('style.css').replace(
  /url\(['"]?\.\/dela.woff2['"]?\)/,
  'url(data:font/woff2;base64,' + read('dela.woff2', 'base64') + ')',
)
const license =
  read('../shorts/dela-OFL.txt') +
  '\n\ngifenc 1.0.3\n' +
  read('../vendor/gifenc-LICENSE.txt')
const page = read('index.html')
  .replace(/<a\s+class="back"[\s\S]*?<\/a\s*>/, '')
  .replace(/<link\s+rel="icon"[^>]+>/, '')
  .replace(/<link\s+rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace(
    /<script\s+type="module"\s+src="play.js"><\/script>/,
    () => '<script>' + outputFiles[0].text + '</script>',
  )
  .replace(
    '</head>',
    () =>
      '<script type="text/plain" id="third-party-licenses">' +
      license +
      '</script>\n</head>',
  )
if (
  !page.includes('data:font/woff2;base64,') ||
  /<(?:link[^>]+(?:stylesheet|icon)|script[^>]+src=)|class="back"/.test(page)
)
  throw Error('Offline build contains a local dependency')
writeFileSync(resolve(process.argv[2] || 'shiokaze.html'), page)
