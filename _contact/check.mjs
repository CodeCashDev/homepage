import test from 'node:test'
import assert from 'node:assert/strict'
import { testApp } from './test-app.mjs'

const { prepareMessage } = testApp()

const form = {
  request: 'web',
  name: 'テスト 相談者',
  email: 'inquiry+tag@example.com',
  message: '  見積もり希望です。\r\n要件はこちらです <text> 🎮  ',
  website: '',
}

test('fixed destination, reply address and normalized plain text', () => {
  const email = prepareMessage(form)
  assert.equal(email.to, 'support@codetas.com')
  assert.equal(email.replyTo, form.email)
  assert.match(email.subject, /Webサイト制作/)
  assert.ok(!email.subject.includes(form.name))
  assert.match(email.body, /見積もり希望です。\n要件はこちらです <text> 🎮$/)
  for (const request of ['app', 'web', 'game', 'both', 'other']) {
    assert.match(prepareMessage({ ...form, request, name: '' }).body, /記入なし/)
  }
})

test('reject unknown fields, hidden spam, arrays and header injection', () => {
  for (const invalid of [null, [], 1, 'text', {}, { request: 'web' }])
    assert.equal(prepareMessage(invalid), null)
  for (const extra of [
    { to: 'somebody@example.com' },
    { cc: '' },
    { from: 'user@example.com' },
    { subject: 'spam' },
    { email: ['user@example.com'] },
    { name: null },
    { name: 'a\r\nBcc: b@example.com' },
    { name: 'a\u2028b' },
    { email: 'a@b.com\n' },
    { email: 'a@b.com\r\nBcc: b@example.com' },
    { request: 'constructor' },
    { request: '__proto__' },
    { website: 'https://example.com' },
    { message: '\u0000' },
  ])
    assert.equal(prepareMessage({ ...form, ...extra }), null)
})

test('reject invalid addresses and oversized or blank input', () => {
  for (const email of [
    '',
    'x',
    'first..last@example.com',
    'a.@example.com',
    'a@b',
    'a@-bad.com',
    'x@y..org',
    'x@a.b,other@email.com',
    'a'.repeat(65) + '@example.com',
  ]) {
    assert.equal(prepareMessage({ ...form, email }), null)
  }
  for (const message of ['', '   \n\t', 'ご'.repeat(801)])
    assert.equal(prepareMessage({ ...form, message }), null)
  assert.equal(prepareMessage({ ...form, name: 'あ'.repeat(81) }), null)
  assert.ok(prepareMessage({ ...form, message: 'あ'.repeat(800), name: 'あ'.repeat(80) }))
})

const payload = JSON.stringify(form)
const sent = { sent: true }
const limited = { sent: false, code: 'limited' }

test('only valid plain-text JSON reaches MailApp', () => {
  const app = testApp()
  for (const [body, type] of [
    [payload, 'application/x-www-form-urlencoded'],
    [payload, 'application/json'],
    ['not json'],
    [JSON.stringify({ ...form, to: 'other@example.com' })],
    [JSON.stringify({ ...form, website: 'https://example.org' })],
    [' '.repeat(8150) + payload],
  ])
    assert.deepEqual(app.post(body, type), { sent: false, code: 'invalid' })
  assert.equal(app.mail.length, 0)
  assert.deepEqual(app.post(payload, 'text/plain'), sent)
  assert.equal(app.mail.length, 1)
  assert.equal(app.mail[0].to, 'support@codetas.com')
  assert.equal(app.mail[0].replyTo, form.email)
  assert.doesNotMatch(JSON.stringify([...app.cache, ...app.properties]), /@|見積もり|相談者/)
})

test('quota, lock and mail errors preserve a retry without exposing details', () => {
  const app = testApp()
  app.busy = true
  assert.deepEqual(app.post(payload), limited)
  app.busy = false
  app.quota = 0
  assert.deepEqual(app.post(payload), limited)
  app.quota = 1
  const send = app.mailer.sendEmail
  app.mailer.sendEmail = () => {
    throw Error(form.email)
  }
  assert.deepEqual(app.post(payload), { sent: false, code: 'failed' })
  assert.equal(app.mail.length, 0)
  app.mailer.sendEmail = send
  assert.deepEqual(app.post(payload), sent)
  assert.equal(app.mail.length, 1)
})

test('lost responses and repeat clicks do not duplicate mail for five minutes', () => {
  const app = testApp()
  assert.deepEqual(app.post(payload), sent)
  app.now += 299000
  assert.deepEqual(app.post(payload), sent)
  assert.equal(app.mail.length, 1)
  app.now += 1000
  assert.deepEqual(app.post(payload), sent)
  assert.equal(app.mail.length, 2)
})

test('per-address limits reset after an hour without further mail', () => {
  const app = testApp()
  for (let i = 0; i < 5; i++)
    assert.deepEqual(app.post(JSON.stringify({ ...form, message: 'test ' + i })), sent)
  assert.deepEqual(
    app.post(JSON.stringify({ ...form, email: form.email.toUpperCase() })),
    limited,
  )
  app.now += 3600000
  assert.deepEqual(app.post(payload), sent)
})

test('site caps survive cache eviction and cover rolling 5-minute and 24-hour windows', () => {
  const app = testApp()
  for (let group = 0; group < 5; group++) {
    for (let i = 0; i < 10; i++) {
      app.cache.clear()
      assert.deepEqual(app.post(payload), sent)
    }
    app.cache.clear()
    assert.deepEqual(app.post(payload), limited)
    app.now += 300000
  }
  assert.deepEqual(app.post(payload), limited)
  assert.equal(app.mail.length, 50)
  app.now += 86400000
  assert.deepEqual(app.post(payload), sent)
  assert.equal(app.mail.length, 51)
})
