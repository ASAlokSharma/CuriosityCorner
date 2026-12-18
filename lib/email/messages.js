'use strict';
// Every outgoing email lives here: subject, HTML and a plain-text twin.

const { COLORS, FONTS, escapeHtml, categoryInfo, truncate, firstName, siteBase, formatIST } = require('./theme');
const { renderEmail, card, quoteCard, chip, button, divider, sectionLabel, paragraph, stepRow, bulletRow, funFactBox, topicRow, metaRows, signoff } = require('./layout');
const { pickTopics, pickFact } = require('../topics');

const nl2br = (s) => escapeHtml(s).replace(/\r?\n/g, '<br />');

function mailtoLink(email, subject) {
  return `mailto:${String(email).trim()}?subject=${encodeURIComponent(subject)}`;
}

function siteLink(env, page = 'index.html') {
  return `${siteBase(env)}/${page}`;
}

/* ------------------------------------------------------------------ */
/* 1. To the owner: someone asked a question on the site               */
/* ------------------------------------------------------------------ */
function ownerRequestEmail(values, env = {}) {
  const cat = categoryInfo(values.category);
  const first = firstName(values.name);
  const site = siteBase(env);
  const replyHref = mailtoLink(values.email, `Re: ${values.topic}`);

  const content = [
    quoteCard(values.topic, cat.color),
    card(
      metaRows([
        { label: 'From', value: escapeHtml(values.name) },
        { label: 'Email', value: `<a href="${escapeHtml(mailtoLink(values.email, 'Hello from Curiosity Corner'))}" style="color:${COLORS.text};text-decoration:underline;">${escapeHtml(values.email)}</a>` },
        { label: 'Category', value: chip(cat.label, cat) },
        { label: 'Arrived', value: escapeHtml(formatIST(values.receivedAt || new Date())) },
      ]),
      { accent: COLORS.ink, padding: '10px 18px' }
    ),
    sectionLabel('In their own words'),
    card(
      `<div style="font:400 14.5px/1.7 ${FONTS.body};color:${COLORS.text};white-space:normal;">${
        values.message ? nl2br(values.message) : `<span style="color:${COLORS.muted};font-style:italic;">No extra details — the question is all they sent.</span>`
      }</div>`,
      { accent: cat.color, bg: '#F7F8FF', padding: '16px 18px' }
    ),
    button(`Reply to ${first}`, replyHref, cat.color),
    `<div style="font:400 12.5px/1.6 ${FONTS.body};color:${COLORS.muted};margin:2px 0 0;">Hitting reply in your mail app goes straight to ${escapeHtml(first)} — no copy-paste needed.</div>`,
  ].join('\n');

  const html = renderEmail({
    subject: `New why 💡 ${truncate(values.topic, 60)}`,
    preheader: `${values.name} · ${cat.label} · asked ${formatIST(values.receivedAt || new Date())}`,
    eyebrow: 'New question',
    accent: cat.color,
    heading: 'A fresh why just landed.',
    intro: `${escapeHtml(first)} asked us something on the site just now. Here it is, with everything you need to reply.`,
    content,
    siteUrl: site,
    footerNote: 'You get this because someone used the contact form on Curiosity Corner.',
  });

  const text = [
    'A FRESH WHY JUST LANDED.',
    '',
    `"${values.topic}"`,
    '',
    `From:     ${values.name}`,
    `Email:    ${values.email}`,
    `Category: ${cat.label}`,
    `Arrived:  ${formatIST(values.receivedAt || new Date())}`,
    '',
    'IN THEIR OWN WORDS',
    values.message || '(No extra details - the question is all they sent.)',
    '',
    `Reply to ${first}: ${replyHref}`,
    '',
    '--',
    'Curiosity Corner - complex things, simply explained',
    site,
  ].join('\n');

  return {
    subject: `New why 💡 ${truncate(values.topic, 60)}`,
    html,
    text,
    replyTo: values.email,
    tags: [{ name: 'type', value: 'contact-owner' }],
  };
}

/* ------------------------------------------------------------------ */
/* 2. To the visitor: we got your question                             */
/* ------------------------------------------------------------------ */
function visitorConfirmationEmail(values, env = {}) {
  const cat = categoryInfo(values.category);
  const first = firstName(values.name);
  const site = siteBase(env);
  const picks = pickTopics(2, { category: values.category });
  const fact = pickFact({ category: values.category, seed: values.topic });

  const content = [
    quoteCard(values.topic, cat.color),
    sectionLabel('What happens next', COLORS.ink),
    card(
      [
        stepRow(1, 'We read it', 'Today. Every question gets read by a real person — no robots.', cat.color),
        stepRow(2, 'We dig in', 'Usually within a few days. Books, papers, and a lot of "huh, interesting".', cat.color),
        stepRow(3, 'It goes live', 'If we answer it, we email you the link. That is the only follow-up.', cat.color),
      ].join(''),
      { accent: cat.color, padding: '18px 20px 8px' }
    ),
    fact ? funFactBox(fact.fact) : '',
    picks.length
      ? sectionLabel('While you wait, try these', COLORS.muted) +
        picks.map((t) => topicRow(t, `${site}/index.html#topic-${t.id}`, categoryInfo(t.category).color)).join('\n')
      : '',
    button('Explore the corner', `${site}/index.html`, COLORS.gear),
    signoff(`Keep asking,<br /><span style="font:800 14px/1.7 ${FONTS.display};color:${COLORS.ink};">Ythaen</span> · Curiosity Corner`),
  ].join('\n');

  const html = renderEmail({
    subject: `Got it, ${first} 💡`,
    preheader: `Your question is in the queue — here is what happens next.`,
    eyebrow: 'Request received',
    accent: cat.color,
    heading: `You asked a good one, ${first}.`,
    intro: 'Your question is in our queue, and a real person will read it. Here is what happens from here.',
    content,
    siteUrl: site,
    footerNote: 'You get this because you asked a question on Curiosity Corner. This is the only email we send about it.',
  });

  const text = [
    `YOU ASKED A GOOD ONE, ${first.toUpperCase()}.`,
    '',
    'Your question is in our queue, and a real person will read it.',
    '',
    `Your question: "${values.topic}"`,
    '',
    'WHAT HAPPENS NEXT',
    '1. We read it - today. Every question gets read by a real person.',
    '2. We dig in - usually within a few days.',
    '3. It goes live - if we answer it, we email you the link.',
    ...(fact ? ['', 'FUN FACT WHILE YOU WAIT', fact.fact] : []),
    ...(picks.length
      ? ['', 'WHILE YOU WAIT, TRY THESE', ...picks.map((t) => `- ${t.title}\n  ${site}/index.html#topic-${t.id}`)]
      : []),
    '',
    `Explore the corner: ${site}/index.html`,
    '',
    'Keep asking,',
    'Ythaen - Curiosity Corner',
    '',
    '--',
    'You get this because you asked a question on Curiosity Corner.',
  ].join('\n');

  return {
    subject: `Got it, ${first} 💡`,
    html,
    text,
    tags: [{ name: 'type', value: 'contact-visitor' }],
  };
}

/* ------------------------------------------------------------------ */
/* 3. To the owner: someone joined the newsletter                      */
/* ------------------------------------------------------------------ */
function ownerSubscriberEmail(email, env = {}) {
  const site = siteBase(env);

  const content = [
    card(
      `<div style="font:800 17px/1.4 ${FONTS.display};color:${COLORS.ink};word-break:break-word;">${escapeHtml(email)}</div>
       <div style="font:400 12.5px/1.6 ${FONTS.body};color:${COLORS.muted};margin-top:4px;">just joined the newsletter</div>`,
      { accent: COLORS.lens, padding: '16px 18px' }
    ),
    paragraph('They got the welcome email with three starter topics. Their address is now in your Resend audience, so the next broadcast reaches them.'),
    button('Open the audience', 'https://resend.com/audiences', COLORS.lens),
  ].join('\n');

  const html = renderEmail({
    subject: 'New subscriber ✨',
    preheader: `${email} joined the newsletter.`,
    eyebrow: 'New subscriber',
    accent: COLORS.lens,
    heading: 'Someone joined the corner.',
    intro: 'A new reader signed up in the site footer.',
    content,
    siteUrl: site,
    footerNote: 'You get this because someone subscribed to the Curiosity Corner newsletter.',
  });

  const text = [
    'SOMEONE JOINED THE CORNER.',
    '',
    `New subscriber: ${email}`,
    '',
    'They got the welcome email with three starter topics.',
    `Audience: https://resend.com/audiences`,
    '',
    '--',
    `Curiosity Corner - ${site}`,
  ].join('\n');

  return {
    subject: 'New subscriber ✨',
    html,
    text,
    replyTo: email,
    tags: [{ name: 'type', value: 'subscribe-owner' }],
  };
}

/* ------------------------------------------------------------------ */
/* 4. To the subscriber: welcome                                       */
/* ------------------------------------------------------------------ */
function welcomeEmail(env = {}) {
  const site = siteBase(env);
  const picks = pickTopics(3, {});
  const address = String(env.MAIL_FROM || '').match(/<([^>]+)>/);

  const bullets = [
    [COLORS.bulb, 'One big why', 'explained the way you would explain it to a curious kid.'],
    [COLORS.violet, 'An analogy', 'that makes it stick long after you close the email.'],
    [COLORS.gear, 'A fun fact', 'to casually ruin dinner conversation with.'],
  ]
    .map(([color, title, rest]) => bulletRow(color, title, rest))
    .join('');

  const content = [
    card(bullets, { accent: COLORS.violet, padding: '16px 18px 8px' }),
    paragraph(
      `Roughly once every couple of weeks. Never more. And if you ever want out, one reply with &ldquo;unsubscribe&rdquo; and you are gone.`,
      { size: '13.5px', color: COLORS.muted }
    ),
    divider(),
    picks.length
      ? sectionLabel('Start with these', COLORS.ink) +
        picks.map((t) => topicRow(t, `${site}/index.html#topic-${t.id}`, categoryInfo(t.category).color)).join('\n')
      : '',
    button('Explore the corner', `${site}/index.html`, COLORS.gear),
    signoff(
      `Got a why of your own? Just reply to this email — a real person reads every one.<br /><br />` +
        `<span style="font:800 14px/1.7 ${FONTS.display};color:${COLORS.ink};">Ythaen</span> · Curiosity Corner`
    ),
  ].join('\n');

  const html = renderEmail({
    subject: 'Welcome to the corner 💡',
    preheader: 'One big why, in plain language. That is what lands in your inbox.',
    eyebrow: 'Welcome aboard',
    accent: COLORS.violet,
    heading: "You're in.",
    intro: 'Thanks for joining Curiosity Corner — the place where big questions get small, friendly answers.',
    content,
    siteUrl: site,
    footerNote: 'You are on this list because you signed up at Curiosity Corner. Reply with "unsubscribe" and you are out.',
  });

  const text = [
    "YOU'RE IN.",
    '',
    'Thanks for joining Curiosity Corner - the place where big questions get small, friendly answers.',
    '',
    'WHAT LANDS IN YOUR INBOX',
    '- One big why, explained the way you would explain it to a curious kid.',
    '- An analogy that makes it stick.',
    '- A fun fact to ruin dinner conversation with.',
    '',
    'Roughly once every couple of weeks. Never more.',
    ...(picks.length ? ['', 'START WITH THESE', ...picks.map((t) => `- ${t.title}\n  ${site}/index.html#topic-${t.id}`)] : []),
    '',
    `Explore the corner: ${site}/index.html`,
    '',
    'Got a why of your own? Just reply to this email - a real person reads every one.',
    '',
    'Ythaen - Curiosity Corner',
    '',
    '--',
    'You are on this list because you signed up at Curiosity Corner. Reply with "unsubscribe" and you are out.',
  ].join('\n');

  return {
    subject: 'Welcome to the corner 💡',
    html,
    text,
    headers: address ? { 'List-Unsubscribe': `<mailto:${address[1]}?subject=unsubscribe>` } : undefined,
    tags: [{ name: 'type', value: 'subscribe-welcome' }],
  };
}

module.exports = {
  ownerRequestEmail,
  visitorConfirmationEmail,
  ownerSubscriberEmail,
  welcomeEmail,
};
