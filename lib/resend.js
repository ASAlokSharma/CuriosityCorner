'use strict';
// Minimal Resend client over fetch(). Works on Node 18+ AND Cloudflare Workers/Pages
// (the official SDK pulls in Node-only code). Same shape the rest of the app uses:
//   client.emails.send({...}) and client.contacts.create({...}) -> { data } | { error }
const API = 'https://api.resend.com';

function toBase64(content) {
  if (typeof content === 'string') return content; // already base64
  let bin = '';
  for (let i = 0; i < content.length; i += 0x8000) bin += String.fromCharCode.apply(null, content.subarray(i, i + 0x8000));
  return btoa(bin);
}

function createResend(apiKey) {
  async function call(path, payload) {
    try {
      const res = await fetch(API + path, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return { data: null, error: { statusCode: res.status, message: json.message || res.statusText, name: json.name } };
      return { data: json, error: null };
    } catch (err) {
      return { data: null, error: { message: err.message } };
    }
  }
  return {
    emails: {
      send: (m) => call('/emails', {
        from: m.from,
        to: m.to,
        subject: m.subject,
        html: m.html,
        text: m.text,
        reply_to: m.replyTo,
        headers: m.headers,
        tags: m.tags,
        attachments: (m.attachments || []).map((a) => ({
          filename: a.filename,
          content: toBase64(a.content),
          content_type: a.contentType,
          content_id: a.inlineContentId,
        })),
      }),
    },
    contacts: {
      create: ({ audienceId, ...rest }) => call('/audiences/' + encodeURIComponent(audienceId) + '/contacts', {
        email: rest.email,
        unsubscribed: rest.unsubscribed,
      }),
    },
  };
}

module.exports = { createResend };
