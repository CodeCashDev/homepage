import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs'
export function prepareAds(config) {
  const { publisher, catalogSlot, approved, consentReady } = config
  if (publisher !== '' && !/^ca-pub-\d{16}$/.test(publisher))
    throw Error('Invalid publisher ID')
  const live = approved === true && consentReady === true
  if (live && (!publisher || !/^\d{10}$/.test(catalogSlot)))
    throw Error('Missing publisher or catalog slot')
  const entry = 'index.html'
  const marker =
    /\n    <meta name="google-adsense-account" content="ca-pub-\d{16}" data-oyatsu>/g
  const root = readFileSync(entry, 'utf8')
  const existing = root.match(/content="ca-(pub-\d{16})" data-oyatsu>/)?.[1]
  const clean = root.replace(marker, '')
  if (publisher && clean.includes('google-adsense-account'))
    throw Error('Review existing AdSense account first')
  const meta = publisher
    ? '\n    <meta name="google-adsense-account" content="' +
      publisher +
      '" data-oyatsu>'
    : ''
  const next = clean.replace('<head>', '<head>' + meta)
  const file = 'ads.txt',
    before = existsSync(file) ? readFileSync(file, 'utf8') : ''
  const line = (id) => 'google.com, ' + id + ', DIRECT, f08c47fec0942fa0'
  const others = before
    .split('\n')
    .filter((l) => !existing || l !== line(existing))
  if (publisher && !others.includes(line(publisher.slice(3))))
    others.unshift(line(publisher.slice(3)))
  if (existing || publisher) {
    const after = others.join('\n')
    if (after.trim()) writeFileSync(file, after)
    else if (before && existing) unlinkSync(file)
  }
  if (root !== next) writeFileSync(entry, next)
  return live
    ? `<aside class="catalog-ad" aria-label="広告"><small>広告</small>
 <ins class="adsbygoogle" style="display:block" data-ad-client="${publisher}" data-ad-slot="${catalogSlot}" data-ad-format="auto" data-full-width-responsive="true"></ins></aside>`
    : ''
}
