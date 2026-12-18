'use strict';
// Reads public/topics.js (the site's single source of topics) so emails can link to
// real answers without duplicating the content. Falls back to [] if it can't be read.
// topics.js is a plain script that sets TOPICS on the global object, so a normal
// require() works on Node and gets bundled on Cloudflare Pages Functions.
let cache = null;

function allTopics() {
  if (cache) return cache;
  try {
    require('../public/topics.js');
    const list = Array.isArray(globalThis.TOPICS) ? globalThis.TOPICS : [];
    cache = list.filter((t) => t && t.id && t.title && t.answer);
  } catch (err) {
    console.warn('Could not load topics for email:', err.message);
    cache = [];
  }
  return cache;
}

/**
 * Pick a few topics for "try these next": same category first, then anything else.
 * Deterministic, so the same question always suggests the same reads.
 */
function pickTopics(count = 2, opts = {}) {
  const list = allTopics();
  if (!list.length) return [];
  const wanted = String(opts.category || '').toLowerCase();
  const same = list.filter((t) => t.category === wanted && t.id !== opts.excludeId);
  const rest = list.filter((t) => t.category !== wanted && t.id !== opts.excludeId);
  return same.concat(rest).slice(0, count);
}

/**
 * One fun fact for the "while you wait" box. Same question always gets the same
 * fact, so a resent email is not a different email.
 */
function pickFact(opts = {}) {
  const list = allTopics().filter((t) => t.fact);
  if (!list.length) return null;
  const same = list.filter((t) => t.category === opts.category);
  const pool = same.length ? same : list;
  const seed = String(opts.seed || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return pool[seed % pool.length];
}

module.exports = { allTopics, pickTopics, pickFact };
