'use strict';
// Newsletter signup using Resend. If RESEND_AUDIENCE_ID is set, the address is also stored
// in that Resend audience so you can send broadcasts from the Resend dashboard.
const { createResend } = require('./resend');
const { ownerSubscriberEmail, welcomeEmail } = require('./email/messages');
const { attachments } = require('./email/assets');

const EMAIL_RE = /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/;

async function handleSubscribe(body, env = process.env, deps = {}) {
  if (body && body.website) return { status: 200, body: { ok: true } };

  const email = String(body?.email ?? '').replace(/[\r\n\t]+/g, ' ').trim();
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return { status: 400, body: { ok: false, errors: { email: 'Please enter a valid email address' } } };
  }
  if (!env.RESEND_API_KEY || !env.OWNER_EMAIL) {
    console.error('Mail not configured: set RESEND_API_KEY and OWNER_EMAIL');
    return { status: 500, body: { ok: false, error: 'Email service is not configured.' } };
  }
  const from = env.MAIL_FROM || 'Curiosity Corner <onboarding@resend.dev>';
  const client = deps.client || createResend(env.RESEND_API_KEY);

  // 1) Save to the audience (if configured). Duplicates are fine - Resend upserts by email.
  if (env.RESEND_AUDIENCE_ID) {
    const r = await client.contacts.create({ audienceId: env.RESEND_AUDIENCE_ID, email, unsubscribed: false });
    if (r.error) {
      console.error('Resend error (audience):', r.error);
      return { status: 502, body: { ok: false, error: 'Could not subscribe you right now. Please try again later.' } };
    }
  }

  // 2) Tell the owner (this is also the record of subscribers when no audience is set).
  const owner = ownerSubscriberEmail(email, env);
  const note = await client.emails.send({
    from,
    to: [env.OWNER_EMAIL],
    replyTo: owner.replyTo || email,
    subject: owner.subject,
    html: owner.html,
    text: owner.text,
    attachments: attachments(),
    tags: owner.tags,
  });
  if (note.error) {
    console.error('Resend error (owner notice):', note.error);
    if (!env.RESEND_AUDIENCE_ID) {
      return { status: 502, body: { ok: false, error: 'Could not subscribe you right now. Please try again later.' } };
    }
  }

  // 3) Welcome email (best effort).
  if (String(env.SEND_CONFIRMATION).toLowerCase() !== 'false') {
    const w = welcomeEmail(env);
    const r = await client.emails.send({
      from,
      to: [email],
      replyTo: env.OWNER_EMAIL,
      subject: w.subject,
      html: w.html,
      text: w.text,
      attachments: attachments(),
      headers: w.headers,
      tags: w.tags,
    });
    if (r.error) console.warn('Resend error (welcome email):', r.error);
  }
  return { status: 200, body: { ok: true } };
}

module.exports = { handleSubscribe };
