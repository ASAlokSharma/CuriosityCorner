'use strict';
const assert = require('assert');
const { handleContact } = require('../lib/contact');
const { handleSubscribe } = require('../lib/subscribe');
const { ownerRequestEmail, visitorConfirmationEmail, ownerSubscriberEmail, welcomeEmail } = require('../lib/email/messages');
const { attachments } = require('../lib/email/assets');

const env = { RESEND_API_KEY: 'x', OWNER_EMAIL: 'owner@test.dev', MAIL_FROM: 'CC <a@b.dev>' };
const good = { name: "Anil O'Neil", email: 'kid@test.com', topic: 'How do dreams work?', category: 'science', message: '<script>alert(1)</script>' };
const mock = (fail) => { const sent = []; return { sent, client: { emails: { send: async (m) => { sent.push(m); return fail ? { error: { message: 'boom' } } : { data: { id: '1' } }; } } } }; };

(async () => {
  let m = mock();
  let r = await handleContact(good, env, m);
  assert.equal(r.status, 200); assert.equal(m.sent.length, 2);
  assert.deepEqual(m.sent[0].to, ['owner@test.dev']); assert.equal(m.sent[0].replyTo, 'kid@test.com');
  assert.ok(!m.sent[0].html.includes('<script>')); assert.ok(m.sent[0].html.includes('&lt;script&gt;'));
  assert.deepEqual(m.sent[1].to, ['kid@test.com']);

  m = mock(); r = await handleContact({ ...good, name: '' }, env, m);
  assert.equal(r.status, 400); assert.equal(m.sent.length, 0);
  r = await handleContact({ ...good, email: 'nope' }, env, m); assert.equal(r.status, 400);
  r = await handleContact({ ...good, category: 'x' }, env, m); assert.equal(r.status, 400);

  m = mock(); r = await handleContact({ ...good, website: 'spam.com' }, env, m);
  assert.equal(r.status, 200); assert.equal(m.sent.length, 0);

  m = mock(); r = await handleContact({ ...good, topic: 'hi\r\nBcc: evil@x.com' }, env, m);
  assert.ok(!/[\r\n]/.test(m.sent[0].subject));

  m = mock(true); r = await handleContact(good, env, m); assert.equal(r.status, 502);
  r = await handleContact(good, {}, mock()); assert.equal(r.status, 500);

  m = mock(); await handleContact(good, { ...env, SEND_CONFIRMATION: 'false' }, m); assert.equal(m.sent.length, 1);
  // newsletter
  m = mock(); m.client.contacts = { create: async (a) => { m.contact = a; return { data: {} }; } };
  r = await handleSubscribe({ email: 'a@b.com' }, { ...env, RESEND_AUDIENCE_ID: 'aud1' }, m);
  assert.equal(r.status, 200); assert.equal(m.contact.audienceId, 'aud1'); assert.equal(m.sent.length, 2);
  m = mock(); r = await handleSubscribe({ email: 'a@b.com' }, env, m); assert.equal(r.status, 200); assert.equal(m.sent.length, 2);
  r = await handleSubscribe({ email: 'bad' }, env, mock()); assert.equal(r.status, 400);
  r = await handleSubscribe({ email: 'a@b.com', website: 'x' }, env, m = mock()); assert.equal(m.sent.length, 0);

  // ---------- email templates ----------
  const vals = { name: 'Anil', email: 'kid@test.com', topic: 'Why <b>cats</b> purr?', category: 'nature', message: 'line one\n<b>bold</b> & co' };
  const site = { SITE_URL: 'https://ex.dev/' };

  const atts = attachments();
  assert.equal(atts.length, 1);
  assert.equal(atts[0].inlineContentId, 'cc-logo');
  assert.equal(atts[0].contentType, 'image/png');
  assert.ok(atts[0].content.length > 2000);

  m = mock(); await handleContact(good, env, m);
  assert.equal(m.sent[0].attachments.length, 1);
  assert.ok(m.sent[0].html.includes('cid:cc-logo'));
  assert.ok(!m.sent[0].html.includes('<script>'));

  const owner = ownerRequestEmail(vals, site);
  assert.ok(owner.subject.startsWith('New why'));
  assert.ok(!owner.html.includes('<b>cats</b>'), 'topic must be escaped');
  assert.ok(owner.html.includes('&lt;b&gt;cats&lt;/b&gt;'));
  assert.ok(!owner.html.includes('<b>bold</b>'), 'message must be escaped');
  assert.ok(owner.html.includes('line one<br />'), 'message keeps line breaks');
  assert.ok(owner.html.includes('mailto:kid@test.com'));
  assert.ok(owner.html.includes('Nature'), 'category label shown');
  assert.ok(owner.text.includes('cats'));
  assert.ok(!owner.html.includes('undefined'));
  assert.ok(!owner.html.includes('[object Object]'));

  const visitor = visitorConfirmationEmail(vals, site);
  assert.ok(visitor.html.includes('https://ex.dev/index.html#topic-'), 'deep links use SITE_URL');
  assert.ok(visitor.html.includes('What happens next'));
  assert.ok(visitor.text.includes('WHAT HAPPENS NEXT'));
  assert.ok(!visitor.html.includes('<b>cats</b>'));

  assert.ok(visitor.html.includes('Fun fact while you wait'), 'confirmation shows a fun fact');
  assert.ok(visitor.html.includes('Ythaen'), 'sign-off is Ythaen');
  assert.ok(!visitor.html.includes('Solitons'));
  assert.ok(visitor.html.includes('https://ythaen.tech'), 'credit links to ythaen.tech');
  assert.ok(visitor.html.includes('&hearts;'));
  assert.ok(visitor.text.includes('FUN FACT WHILE YOU WAIT'));
  assert.ok(!/undefined/.test(visitor.html));

  const welcome = welcomeEmail({ SITE_URL: 'https://ex.dev', MAIL_FROM: 'Curiosity Corner <littlewhy@ex.dev>' });
  assert.equal(welcome.headers['List-Unsubscribe'], '<mailto:littlewhy@ex.dev?subject=unsubscribe>');
  assert.ok((welcome.html.match(/Read the answer/g) || []).length >= 3, 'welcome suggests three topics');
  assert.ok(welcome.html.includes('cid:cc-logo'));

  const sub = ownerSubscriberEmail('a<b>@x.com', site);
  assert.ok(sub.html.includes('a&lt;b&gt;@x.com'));
  assert.ok(sub.subject.includes('New subscriber'));

  m = mock(); m.client.contacts = { create: async () => ({ data: {} }) };
  await handleSubscribe({ email: 'new@x.com' }, { ...env, SITE_URL: 'https://ex.dev' }, m);
  assert.equal(m.sent.length, 2);
  assert.ok(m.sent[1].html.includes('cid:cc-logo'), 'welcome email carries the logo');
  assert.equal(m.sent[1].replyTo, 'owner@test.dev');

  console.log('All tests passed');
})().catch((e) => { console.error(e); process.exit(1); });
