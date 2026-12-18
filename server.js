'use strict';
require('dotenv').config();
const path = require('path');
const express = require('express');
const rateLimit = require('express-rate-limit');
const { handleContact } = require('./lib/contact');
const { handleSubscribe } = require('./lib/subscribe');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '20kb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many requests. Please try again in a few minutes.' },
});

app.post('/api/contact', limiter, async (req, res) => {
  try {
    const { status, body } = await handleContact(req.body);
    res.status(status).json(body);
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Something went wrong. Please try again later.' });
  }
});

app.post('/api/subscribe', limiter, async (req, res) => {
  try {
    const { status, body } = await handleSubscribe(req.body);
    res.status(status).json(body);
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Something went wrong. Please try again later.' });
  }
});

// Only /public is served, so server code and .env are never exposed.
app.use(express.static(path.join(__dirname, 'public')));

const port = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(port, () => console.log(`Curiosity Corner running at http://localhost:${port}`));
}
module.exports = app;
