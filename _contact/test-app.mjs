// Run the deployed source unchanged, replacing only Google services. No network access.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('./src/inquiry.js', import.meta.url), 'utf8')

export function testApp() {
  const mail = []
  const properties = new Map()
  const cache = new Map()
  let locked = false
  const app = { mail, properties, cache, quota: 100, now: Date.now() }
  const services = {
    Date: { now: () => app.now },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' },
      computeDigest: (algorithm, value, charset) =>
        createHash(algorithm).update(value, charset).digest(),
      base64EncodeWebSafe: (bytes) => bytes.toString('base64url'),
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (body) => ({ setMimeType: (type) => ({ type, body }) }),
    },
    MailApp: {
      getRemainingDailyQuota: () => app.quota,
      sendEmail: (email) => mail.push(email),
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => !app.busy && !locked && (locked = true),
        releaseLock() {
          locked = false
        },
      }),
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (key) => properties.get(key) ?? null,
        setProperty: (key, value) => properties.set(key, value),
      }),
    },
    CacheService: {
      getScriptCache: () => ({
        get(key) {
          const item = cache.get(key)
          return item?.expires > app.now ? item.value : null
        },
        put: (key, value, seconds) =>
          cache.set(key, { value, expires: app.now + seconds * 1000 }),
      }),
    },
  }
  runInNewContext(source, services)
  app.prepareMessage = services.prepareMessage
  app.mailer = services.MailApp
  app.post = (contents, type = 'text/plain;charset=UTF-8') => {
    const contentLength = Buffer.byteLength(contents)
    const output = services.doPost({
      postData: { type, contents, length: contentLength },
      contentLength,
    })
    if (output.type !== 'application/json') throw Error('Expected a JSON response')
    return JSON.parse(output.body)
  }
  return app
}
