'use strict'

const recipient = 'support@codetas.com'
const topics = {
  app: 'Webサービス開発',
  web: 'Webサイト制作',
  game: 'ゲーム開発',
  both: '複数のご相談',
  other: 'まだ未定',
}
const fields = new Set(['request', 'email', 'name', 'message', 'website'])

function validAddress(address) {
  if (address.length > 254 || /[\r\n]/.test(address)) return false
  const parts = address.split('@')
  if (parts.length !== 2) return false
  const [local, domain] = parts
  if (
    !local ||
    local.length > 64 ||
    local.startsWith('.') ||
    local.endsWith('.') ||
    local.includes('..')
  )
    return false
  if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_{}|~-]+$/.test(local)) return false
  const labels = domain.split('.')
  return (
    labels.length > 1 &&
    labels.every((label) => /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(label))
  )
}

function prepareMessage(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  if (
    Object.entries(input).some(([key, value]) => !fields.has(key) || typeof value !== 'string')
  )
    return null
  const { request, email = '', name = '', message = '', website = '' } = input
  if (!Object.prototype.hasOwnProperty.call(topics, request) || website !== '') return null
  if (!validAddress(email) || name.length > 80 || /[\p{Cc}\u2028\u2029]/u.test(name))
    return null
  if (
    !message.trim() ||
    message.length > 800 ||
    /[\p{Cc}]/u.test(message.replace(/[\r\n\t]/g, ''))
  )
    return null

  // Only the validated Reply-To value comes from the visitor. The envelope is fixed.
  return {
    to: recipient,
    replyTo: email,
    subject: '【CodeTas】開発のご相談（' + topics[request] + '）',
    name: 'CodeTas Web',
    body: [
      'CodeTasのWebサイトからお問い合わせが届きました。',
      '',
      'ご相談の種類　' + topics[request],
      'お名前　' + (name.trim() || '記入なし'),
      '返信先　' + email,
      '',
      'ご相談内容',
      message.trim().replace(/\r\n?/g, '\n'),
    ].join('\n'),
  }
}

function digest(value) {
  const bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    value,
    Utilities.Charset.UTF_8,
  )
  return Utilities.base64EncodeWebSafe(bytes)
}

function deliver(email) {
  // A double-click or retry after a lost response must not send another copy.
  const lock = LockService.getScriptLock()
  if (!lock.tryLock(3000)) return { sent: false, code: 'limited' }
  try {
    const cache = CacheService.getScriptCache()
    const receipt = 'sent:' + digest(JSON.stringify(email))
    if (cache.get(receipt)) return { sent: true }

    const sender = 'sender:' + digest(email.replyTo.toLowerCase())
    const count = Number(cache.get(sender))
    const now = Date.now()
    const store = PropertiesService.getScriptProperties()
    // Only timestamps persist. Keep an independent budget even if the cache evicts entries.
    const recent = JSON.parse(store.getProperty('attempts') || '[]').filter(
      (time) => now - time < 86400000,
    )
    if (
      count >= 5 ||
      recent.length >= 50 ||
      recent.filter((time) => now - time < 300000).length >= 10 ||
      MailApp.getRemainingDailyQuota() < 1
    )
      return { sent: false, code: 'limited' }

    store.setProperty('attempts', JSON.stringify(recent.concat(now)))
    cache.put(sender, String(count + 1), 3600)
    MailApp.sendEmail(email)
    try {
      cache.put(receipt, '1', 300)
    } catch {
      // The mail service already accepted this message.
    }
    return { sent: true }
  } finally {
    lock.releaseLock()
  }
}

function response(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(
    ContentService.MimeType.JSON,
  )
}

function doPost(event) {
  const post = event && event.postData
  const invalid = { sent: false, code: 'invalid' }
  if (
    !post ||
    typeof post.contents !== 'string' ||
    post.contents.length > 8192 ||
    event.contentLength > 8192 ||
    String(post.type).split(';')[0].trim().toLowerCase() !== 'text/plain'
  )
    return response(invalid)

  let email
  try {
    email = prepareMessage(JSON.parse(post.contents))
  } catch {
    return response(invalid)
  }
  if (!email) return response(invalid)
  try {
    return response(deliver(email))
  } catch {
    // Never log submissions or echo a mail provider error into a public response.
    return response({ sent: false, code: 'failed' })
  }
}
