'use strict';
// Table-based email layout. Everything is inline-styled because Gmail strips <style>
// in some clients and Outlook ignores most modern CSS. box-shadow is a bonus: it
// degrades to a plain bordered card where it is not supported.

const { COLORS, FONTS, escapeHtml } = require('./theme');

const LOGO_CID = 'cc-logo';

// Credit line under every email. Change these two values to rebrand.
const CREDIT_NAME = 'Ythaen';
const CREDIT_URL = 'https://ythaen.tech';

const t = (style, inner, extra = '') =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${extra} style="border-collapse:collapse;${style}"><tr><td>${inner}</td></tr></table>`;

/** A "sticker" card: ink border, rounded, with a coloured offset shadow. */
function card(inner, opts = {}) {
  const accent = opts.accent || COLORS.ink;
  const bg = opts.bg || COLORS.card;
  const pad = opts.padding || '18px 20px';
  const radius = opts.radius || '16px';
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;margin:0 0 18px;">
    <tr>
      <td bgcolor="${accent}" style="background-color:${accent};border-radius:${radius};padding:0 5px 5px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;background-color:${bg};border:2px solid ${COLORS.ink};border-radius:${radius};">
          <tr><td style="padding:${pad};">${inner}</td></tr>
        </table>
      </td>
    </tr>
  </table>`;
}

/** The question itself, set in a serif italic — the "elegant" bit. */
function quoteCard(text, accent = COLORS.bulb) {
  const inner = `
    <div style="font:400 26px/1 ${FONTS.quote};color:${accent};height:20px;">&ldquo;</div>
    <div class="quote" style="font:italic 400 20px/1.45 ${FONTS.quote};color:${COLORS.ink};margin:0 0 2px;">${escapeHtml(text)}</div>`;
  return card(inner, { accent, padding: '14px 20px 16px' });
}

function chip(label, { color = COLORS.bulb, tint = '#E8F1FF' } = {}) {
  return `<span style="display:inline-block;padding:4px 11px;border-radius:999px;background-color:${tint};border:2px solid ${color};font:800 10px/1.5 ${FONTS.body};letter-spacing:1.3px;text-transform:uppercase;color:${COLORS.ink};">${escapeHtml(label)}</span>`;
}

/** Bulletproof-ish pill button: a table cell with a border and an offset shadow. */
function button(label, href, color = COLORS.gear) {
  return `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;margin:4px 0 6px;">
    <tr>
      <td bgcolor="${color}" style="background-color:${color};border:2px solid ${COLORS.ink};border-radius:999px;box-shadow:4px 4px 0 ${COLORS.ink};">
        <a href="${escapeHtml(href)}" style="display:inline-block;padding:13px 26px;font:800 15px/1.2 ${FONTS.body};color:${COLORS.ink};text-decoration:none;">${escapeHtml(label)}</a>
      </td>
    </tr>
  </table>`;
}

function divider() {
  return `<div style="height:0;line-height:0;font-size:0;border-top:2px dashed ${COLORS.line};margin:22px 0;">&nbsp;</div>`;
}

function sectionLabel(text, color = COLORS.muted) {
  return `<div style="font:800 11px/1.6 ${FONTS.body};letter-spacing:1.6px;text-transform:uppercase;color:${color};margin:0 0 10px;">${escapeHtml(text)}</div>`;
}

function paragraph(html, opts = {}) {
  return `<p style="margin:0 0 ${opts.gap || '14px'};font:${opts.weight || '400'} ${opts.size || '15px'}/${opts.line || '1.6'} ${FONTS.body};color:${opts.color || COLORS.text};">${html}</p>`;
}

function stepRow(n, title, text, accent = COLORS.bulb) {
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:0 0 12px;">
    <tr>
      <td width="38" valign="top" style="width:38px;padding:1px 0 0;">
        <div style="width:28px;height:28px;border-radius:14px;background-color:${accent};border:2px solid ${COLORS.ink};font:800 13px/30px ${FONTS.body};color:${COLORS.ink};text-align:center;">${n}</div>
      </td>
      <td valign="top">
        <div style="font:800 14px/1.4 ${FONTS.body};color:${COLORS.ink};margin:0 0 1px;">${escapeHtml(title)}</div>
        <div style="font:400 13.5px/1.55 ${FONTS.body};color:${COLORS.muted};">${escapeHtml(text)}</div>
      </td>
    </tr>
  </table>`;
}

/** The "fun fact while you wait" box — a real fact from the topic library. */
function funFactBox(fact, opts = {}) {
  const accent = opts.accent || COLORS.gear;
  return card(
    `<div style="font:800 10px/1.6 ${FONTS.body};letter-spacing:1.5px;text-transform:uppercase;color:#7A5B00;">Fun fact while you wait</div>
     <div style="font:400 14px/1.6 ${FONTS.body};color:${COLORS.ink};margin-top:5px;">${escapeHtml(fact)}</div>`,
    { accent, bg: '#FFF6DC', padding: '14px 18px' }
  );
}

/** A one-line bullet with a coloured dot. Safer than emoji across mail clients. */
function bulletRow(color, title, rest) {
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:0 0 12px;">
    <tr>
      <td width="24" valign="top" style="width:24px;padding:7px 0 0;">
        <div style="width:10px;height:10px;border-radius:5px;background-color:${color};border:2px solid ${COLORS.ink};line-height:0;font-size:0;">&nbsp;</div>
      </td>
      <td valign="top" style="font:400 14px/1.6 ${FONTS.body};color:${COLORS.text};"><b style="color:${COLORS.ink};">${escapeHtml(title)}</b> ${escapeHtml(rest)}</td>
    </tr>
  </table>`;
}

/** One "try this next" topic, linking to the answer on the site. */
function topicRow(topic, url, accent = COLORS.bulb) {
  const href = escapeHtml(url);
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;margin:0 0 10px;">
    <tr>
      <td style="background-color:${COLORS.card};border:2px solid ${COLORS.ink};border-left:6px solid ${accent};border-radius:14px;padding:12px 14px;">
        <a href="${href}" style="text-decoration:none;">
          <div style="font:800 14.5px/1.4 ${FONTS.body};color:${COLORS.ink};margin:0 0 3px;">${escapeHtml(topic.title)}</div>
          <div style="font:400 13px/1.5 ${FONTS.body};color:${COLORS.muted};margin:0 0 6px;">${escapeHtml(topic.answer)}</div>
          <div style="font:800 12px/1.4 ${FONTS.body};color:${COLORS.ink};text-decoration:underline;">Read the answer &rarr;</div>
        </a>
      </td>
    </tr>
  </table>`;
}

/** Label / value rows, used for the "who sent this" block. */
function metaRows(rows) {
  const cells = rows
    .map(
      (r) => `
    <tr>
      <td width="92" valign="top" style="width:92px;padding:7px 0;font:800 10px/1.6 ${FONTS.body};letter-spacing:1.3px;text-transform:uppercase;color:${COLORS.muted};">${escapeHtml(r.label)}</td>
      <td valign="top" style="padding:7px 0;font:600 13.5px/1.6 ${FONTS.body};color:${COLORS.text};word-break:break-word;">${r.value}</td>
    </tr>`
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">${cells}</table>`;
}

function signoff(html) {
  return `<div style="margin:22px 0 4px;font:400 14.5px/1.7 ${FONTS.body};color:${COLORS.muted};">${html}</div>`;
}

/**
 * Wraps content in the Curiosity Corner shell.
 * @param {object} o
 * @param {string} o.heading   big headline (plain text, escaped)
 * @param {string} o.eyebrow   small caps line above the headline
 * @param {string} o.preheader hidden preview text shown next to the subject in inboxes
 * @param {string} o.content   body HTML (already built with the helpers above)
 */
function renderEmail(o) {
  const accent = o.accent || COLORS.bulb;
  const site = o.siteUrl || 'https://ythaen.tech';
  const footerNote = o.footerNote || 'You are receiving this because of something you did on Curiosity Corner.';
  const footerLinks = o.footerLinks !== false;

  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>${escapeHtml(o.subject || o.heading || 'Curiosity Corner')}</title>
<style type="text/css">
  body { margin:0 !important; padding:0 !important; width:100% !important; }
  a { color:${COLORS.ink}; }
  @media only screen and (max-width:620px) {
    .shell { width:100% !important; border-radius:0 !important; border-left:0 !important; border-right:0 !important; }
    .pad { padding-left:20px !important; padding-right:20px !important; }
    .h1 { font-size:26px !important; line-height:1.2 !important; }
    .quote { font-size:18px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:${COLORS.page};-webkit-text-size-adjust:100%;">
<div style="display:none;font-size:1px;color:${COLORS.page};line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${escapeHtml(o.preheader || '')}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;background-color:${COLORS.page};">
  <tr>
    <td align="center" style="padding:26px 12px 30px;">
      <table role="presentation" class="shell" width="600" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;width:600px;max-width:600px;background-color:${COLORS.paper};border:2px solid ${COLORS.ink};border-radius:22px;overflow:hidden;">

        <!-- accent strip -->
        <tr><td bgcolor="${accent}" style="background-color:${accent};height:6px;line-height:6px;font-size:0;">&nbsp;</td></tr>

        <!-- header: the logo lockup, centred, on the ink band -->
        <tr>
          <td bgcolor="${COLORS.ink}" style="background-color:${COLORS.ink};padding:24px 26px 20px;text-align:center;">
            <img src="cid:${LOGO_CID}" width="240" height="94" alt="Curiosity Corner" style="display:block;margin:0 auto 8px;border:0;outline:none;width:240px;height:94px;" />
            <div style="font:600 9.5px/1.4 ${FONTS.body};color:${COLORS.faint};letter-spacing:2.2px;text-transform:uppercase;">Complex things, simply explained</div>
          </td>
        </tr>

        <!-- hero -->
        <tr>
          <td class="pad" style="padding:30px 30px 4px;">
            ${o.eyebrow ? `<div style="font:800 11px/1.6 ${FONTS.body};letter-spacing:1.8px;text-transform:uppercase;color:${accent};margin:0 0 8px;">${escapeHtml(o.eyebrow)}</div>` : ''}
            <h1 class="h1" style="margin:0 0 10px;font:800 30px/1.18 ${FONTS.display};color:${COLORS.ink};letter-spacing:-0.5px;">${escapeHtml(o.heading)}</h1>
            ${o.intro ? `<p style="margin:0 0 20px;font:400 15.5px/1.6 ${FONTS.body};color:${COLORS.muted};">${o.intro}</p>` : ''}
          </td>
        </tr>

        <!-- body -->
        <tr>
          <td class="pad" style="padding:6px 30px 26px;">
            ${o.content}
          </td>
        </tr>

        <!-- footer -->
        <tr>
          <td bgcolor="${COLORS.ink}" style="background-color:${COLORS.ink};padding:20px 26px 22px;">
            <div style="font:800 13px/1.6 ${FONTS.display};color:#FFFFFF;letter-spacing:0.2px;">Curiosity Corner</div>
            ${
              footerLinks
                ? `<div style="font:600 12px/1.9 ${FONTS.body};color:${COLORS.faint};">
                    <a href="${escapeHtml(site)}/index.html" style="color:#FFFFFF;text-decoration:none;">Topics</a>
                    <span style="color:#5B6096;">&nbsp;·&nbsp;</span>
                    <a href="${escapeHtml(site)}/about.html" style="color:#FFFFFF;text-decoration:none;">About</a>
                    <span style="color:#5B6096;">&nbsp;·&nbsp;</span>
                    <a href="${escapeHtml(site)}/contact.html" style="color:#FFFFFF;text-decoration:none;">Ask a question</a>
                  </div>`
                : ''
            }
            <div style="font:400 11.5px/1.7 ${FONTS.body};color:${COLORS.faint};margin-top:8px;">${escapeHtml(footerNote)}</div>
          </td>
        </tr>

      </table>
      <div style="max-width:600px;margin:14px auto 0;font:400 11.5px/1.7 ${FONTS.body};color:#8B90BC;text-align:center;">
        Made with <span style="color:${COLORS.balloon};">&hearts;</span> by
        <a href="${CREDIT_URL}" style="color:#6E74A8;text-decoration:underline;font-weight:700;">${CREDIT_NAME}</a>
        <span style="color:#B9BDE0;">&middot;</span>
        <a href="${CREDIT_URL}" style="color:#6E74A8;text-decoration:none;">ythaen.tech</a>
      </div>
    </td>
  </tr>
</table>
</body>
</html>`;
}

module.exports = {
  LOGO_CID,
  renderEmail,
  card,
  quoteCard,
  chip,
  button,
  divider,
  sectionLabel,
  paragraph,
  stepRow,
  bulletRow,
  funFactBox,
  topicRow,
  metaRows,
  signoff,
  t,
};
