'use strict';
// Renders each email to ./preview/*.html with the logo inlined as a data URI,
// so you can open them in a browser without sending anything.
const fs = require('fs');
const path = require('path');
const { ownerRequestEmail, visitorConfirmationEmail, ownerSubscriberEmail, welcomeEmail } = require('../lib/email/messages');

const out = path.join(__dirname, '..', 'preview');
fs.mkdirSync(out, { recursive: true });

const png = fs.readFileSync(path.join(__dirname, '..', 'lib', 'email', 'assets', 'logo.png')).toString('base64');
const dataUri = `data:image/png;base64,${png}`;

const env = { SITE_URL: 'https://ythaen.tech', MAIL_FROM: 'Curiosity Corner <littlewhy@ythaen.tech>' };
const values = {
  name: 'Aarav Mehta',
  email: 'aarav.mehta@example.com',
  topic: 'Why do cats purr?',
  category: 'nature',
  message: 'My daughter keeps asking this at bedtime and I have run out of good answers.\nShe is six, so keep it simple please!',
};

const mails = {
  'owner-request': ownerRequestEmail(values, env),
  'visitor-confirmation': visitorConfirmationEmail(values, env),
  'owner-subscriber': ownerSubscriberEmail('aarav.mehta@example.com', env),
  'welcome': welcomeEmail(env),
};

for (const [name, mail] of Object.entries(mails)) {
  const html = mail.html.split('cid:cc-logo').join(dataUri);
  fs.writeFileSync(path.join(out, `${name}.html`), html);
  fs.writeFileSync(path.join(out, `${name}.txt`), mail.text);
  console.log(name, '| subject:', mail.subject, '| html', (html.length / 1024).toFixed(1) + 'kb');
}
