'use strict';
// Shared contact-form logic, used by both server.js (Express) and api/contact.js (Vercel).
const { createResend } = require('./resend');
const { ownerRequestEmail, visitorConfirmationEmail } = require('./email/messages');
const { attachments } = require('./email/assets');
const { escapeHtml } = require('./email/theme');

const CATEGORIES = ['science', 'technology', 'nature', 'space', 'other'];
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u;
const EMAIL_RE = /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/;

// Strip CR/LF so user input can never inject headers / extra subject lines.
const oneLine = (s) => String(s).replace(/[\r\n\t]+/g, ' ').trim();

function validate(body = {}) {
  const v = {
    name: oneLine(body.name ?? ''),
    email: oneLine(body.email ?? ''),
    topic: oneLine(body.topic ?? ''),
    category: String(body.category ?? '').toLowerCase().trim(),
    message: String(body.message ?? '').trim(),
  };
  const errors = {};
  if (!v.name) errors.name = 'Name cannot be empty';
  else if (v.name.length > 80 || !NAME_RE.test(v.name)) errors.name = 'Please enter a valid name (letters and spaces only)';
  if (!v.email) errors.email = 'Email cannot be empty';
  else if (v.email.length > 254 || !EMAIL_RE.test(v.email)) errors.email = 'Please enter a valid email address';
  if (v.topic.length < 3) errors.topic = 'Topic should be at least 3 characters long';
  else if (v.topic.length > 150) errors.topic = 'Topic is too long (max 150 characters)';
  if (!CATEGORIES.includes(v.category)) errors.category = 'Please select a valid category';
  if (v.message.length > 2000) errors.message = 'Details are too long (max 2000 characters)';
  return { values: v, errors };
}

/**
 * @returns {Promise<{status:number, body:object}>}
 * `deps.client` can be injected for tests.
 */
async function handleContact(body, env = process.env, deps = {}) {
  // Honeypot: bots fill hidden fields. Pretend success, send nothing.
  if (body && body.website) return { status: 200, body: { ok: true } };

  const { values, errors } = validate(body);
  if (Object.keys(errors).length) return { status: 400, body: { ok: false, errors } };

  if (!env.RESEND_API_KEY || !env.OWNER_EMAIL) {
    console.error('Mail not configured: set RESEND_API_KEY and OWNER_EMAIL');
    return { status: 500, body: { ok: false, error: 'Email service is not configured.' } };
  }
  const from = env.MAIL_FROM || 'Curiosity Corner <onboarding@resend.dev>';
  const client = deps.client || createResend(env.RESEND_API_KEY);

  const owner = ownerRequestEmail(values, env);
  const { error } = await client.emails.send({
    from,
    to: [env.OWNER_EMAIL],
    replyTo: owner.replyTo || values.email,
    subject: owner.subject.slice(0, 200),
    html: owner.html,
    text: owner.text,
    attachments: attachments(),
    tags: owner.tags,
  });
  if (error) {
    console.error('Resend error (owner email):', error);
    return { status: 502, body: { ok: false, error: 'Could not send your message right now. Please try again later.' } };
  }

  // Confirmation to the visitor is best-effort: the request itself already succeeded.
  if (String(env.SEND_CONFIRMATION).toLowerCase() !== 'false') {
    const conf = visitorConfirmationEmail(values, env);
    const r = await client.emails.send({
      from,
      to: [values.email],
      replyTo: env.OWNER_EMAIL,
      subject: conf.subject,
      html: conf.html,
      text: conf.text,
      attachments: attachments(),
      tags: conf.tags,
    });
    if (r.error) console.warn('Resend error (confirmation email):', r.error);
  }
  return { status: 200, body: { ok: true } };
}

module.exports = { handleContact, validate, escapeHtml };
