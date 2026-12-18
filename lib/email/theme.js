'use strict';
// Shared palette, fonts and small helpers for every outgoing email.
// Colours mirror public/style.css so the emails look like the site.

const COLORS = {
  ink: '#12143A',
  inkDeep: '#0B0D2A',
  paper: '#FFFDF6', // warm paper for the email card
  page: '#EDF0FF', // lavender page behind the card
  card: '#FFFFFF',
  text: '#1B1E4D',
  muted: '#5B6086',
  faint: '#A6ABD6',
  line: '#D9DDF5',
  bulb: '#3D8BFF',
  gear: '#FFC233',
  lens: '#35D6A0',
  violet: '#9B86FF',
  balloon: '#FF5C70',
};

const CATEGORY = {
  science: { label: 'Science', color: COLORS.bulb, tint: '#E8F1FF' },
  technology: { label: 'Technology', color: COLORS.gear, tint: '#FFF6DC' },
  nature: { label: 'Nature', color: COLORS.lens, tint: '#E2FBF1' },
  space: { label: 'Space', color: COLORS.violet, tint: '#F1ECFF' },
  other: { label: 'Other', color: COLORS.balloon, tint: '#FFEBEE' },
};

// No webfonts in email: these stacks are chosen so the fallback still looks friendly.
const FONTS = {
  display: "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif",
  body: "'Segoe UI', Helvetica, Arial, sans-serif",
  quote: "Georgia, 'Times New Roman', serif",
};

const escapeHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const escapeAttr = escapeHtml;

const categoryInfo = (id) => CATEGORY[String(id || '').toLowerCase()] || CATEGORY.other;

function truncate(s, n) {
  const str = String(s ?? '').replace(/\s+/g, ' ').trim();
  return str.length > n ? `${str.slice(0, n - 1).trimEnd()}…` : str;
}

function firstName(name) {
  return String(name || '').trim().split(/\s+/)[0] || 'friend';
}

// Where the "read more" links point. Set SITE_URL in .env when the site is deployed.
function siteBase(env = {}) {
  return String(env.SITE_URL || 'https://ythaen.tech').replace(/\/+$/, '');
}

// "Curiosity Corner <littlewhy@ythaen.tech>" -> "littlewhy@ythaen.tech"
function mailbox(from) {
  const m = String(from || '').match(/<([^>]+)>/);
  return (m ? m[1] : String(from || '')).trim();
}

function formatIST(date = new Date()) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(date) + ' IST';
}

module.exports = {
  COLORS,
  CATEGORY,
  FONTS,
  escapeHtml,
  escapeAttr,
  categoryInfo,
  truncate,
  firstName,
  siteBase,
  mailbox,
  formatIST,
};
