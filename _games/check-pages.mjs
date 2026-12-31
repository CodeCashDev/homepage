import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import retired, { published } from './catalog.mjs'
const read = (path) => readFileSync(path, 'utf8')
const site = 'https://www.codetas.com'
const home = read('index.html')
const listing = read('games/index.html')
const map = read('sitemap.xml')
const exclusions = read('_config.yml')
  .split('\n')
  .filter((s) => s.startsWith('  - '))
  .map((s) => s.slice(4))
const excluded = (file) =>
  exclusions.some((prefix) => file === prefix || file.startsWith(prefix + '/'))
const games = published.map(([id]) => id)
const docs = ['about', 'partners', 'privacy', 'terms']
assert.deepEqual(games, ['shiokaze', 'iiwake'])
assert.ok(excluded('_games/retired/index.html'))
assert.ok(excluded('_contact/src/inquiry.js'))
assert.ok(excluded('games/engine.js'))
const pages = readdirSync('games').filter((id) => existsSync('games/' + id + '/index.html'))
assert.deepEqual(pages.sort(), [...games, ...docs].sort())
assert.deepEqual(
  [...listing.matchAll(/<article data-id="([^"]+)"/g)].map((m) => m[1]),
  games,
)
assert.deepEqual(
  [...map.matchAll(/<loc>https:\/\/www\.codetas\.com\/games\/([^<]*)<\/loc>/g)]
    .map((m) => m[1])
    .sort(),
  ['', ...[...games, ...docs].map((s) => s + '/')].sort(),
)
// The studio lists its own products. The game catalog remains at /games/.
assert.ok(home.includes('href="/games/"'))
assert.ok(home.includes('href="mailto:support@codetas.com"'))
assert.match(
  home,
  /<form\s+id="inquiry"\s+action="https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec"\s+method="post"\s+hidden\s*>/,
)
assert.doesNotMatch(home, /id="copyText"|下書きをコピー/)
assert.ok(home.includes('rel="canonical" href="' + site + '/"'))
for (const [url, name] of [
  ['https://guchix.jp/', '愚痴X'],
  ['https://bodogetown.jp/', 'ボドゲタウン'],
  ['/tri-clash/', 'TRI CLASH'],
]) {
  assert.ok(home.includes('href="' + url + '"') && home.includes(name), name)
}
assert.doesNotMatch(home, /noindex|@@|非公開プレビュー|制作デモ|data-showcase|PLAY LAB/)
const metadata = JSON.parse(
  home.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1],
)
assert.ok(
  metadata['@graph'].some(
    (item) => item['@type'] === 'Organization' && item.url === site + '/',
  ),
)
const services = readdirSync('services')
  .filter((name) => name.endsWith('.html'))
  .map((name) => 'services/' + name)
for (const file of ['index.html', ...services]) {
  const html = read(file)
  for (const [, prefix, id] of html.matchAll(/href="(\/?)#([^"]+)"/g)) {
    const target = prefix ? home : html
    assert.ok(target.includes('id="' + id + '"'), file + ' -> ' + prefix + '#' + id)
  }
}
const files = [
  'index.html',
  '404.html',
  'games/index.html',
  ...pages.map((id) => 'games/' + id + '/index.html'),
]
for (const [id, title] of published) {
  assert.ok(listing.includes('href="/games/' + id + '/"'))
  assert.ok(listing.includes(title))
  assert.ok(!home.includes('href="/games/' + id + '/"'))
  const page = read('games/' + id + '/index.html')
  assert.ok(page.includes('rel="canonical" href="' + site + '/games/' + id + '/"'))
  assert.ok(page.includes('games/social/' + id + '.jpg'))
}
for (const id of ['archive', ...retired.map((g) => g[0])]) {
  assert.ok(!existsSync('games/' + id + '/index.html'))
  assert.ok(existsSync('_games/retired/' + id + '/index.html'))
  for (const file of files)
    assert.ok(!read(file).includes('/games/' + id + '/'), file + ' -> ' + id)
}
for (const file of files) {
  const html = read(file)
  for (const [, src] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
    const url = new URL(src, site + '/' + file)
    if (url.origin !== site) continue
    const path = relative(
      '.',
      resolve('.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '')),
    )
    assert.ok(!excluded(path) && existsSync(path), file + ' -> ' + path)
  }
  for (const [, path] of html.matchAll(
    /property="og:image" content="https:\/\/www\.codetas\.com\/([^"?]+)/g,
  )) {
    assert.ok(!excluded(path) && existsSync(path), file + ' -> ' + path)
  }
}
console.log(
  'Two game pages, homepage, canonical URLs, local assets, metadata and retired routes passed',
)
