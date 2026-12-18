// Vercel serverless entry (only used if you deploy to Vercel; `public/` is served as static files).
const { handleContact } = require('../lib/contact');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });
  try {
    const { status, body } = await handleContact(req.body);
    res.status(status).json(body);
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Something went wrong. Please try again later.' });
  }
};
