const express = require('express');
const { nanoid } = require('nanoid');
const auth = require('../middleware/auth');
const Url = require('../models/Url');

const router = express.Router();
router.use(auth);

const BASE = () => (process.env.BASE_URL || 'http://localhost:5000').replace(/\/$/, '');

function normalizeUrl(input) {
  let value = String(input || '').trim();
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  try {
    const u = new URL(value);
    if (!['http:', 'https:'].includes(u.protocol)) return null;
    if (!u.hostname.includes('.') && u.hostname !== 'localhost') return null;
    return u.href;
  } catch {
    return null;
  }
}

const present = (doc) => ({
  id: doc._id,
  originalUrl: doc.originalUrl,
  shortCode: doc.shortCode,
  shortUrl: `${BASE()}/${doc.shortCode}`,
  clicks: doc.clicks,
  lastVisitedAt: doc.lastVisitedAt,
  createdAt: doc.createdAt,
});

router.post('/', async (req, res, next) => {
  try {
    const originalUrl = normalizeUrl(req.body.originalUrl);
    if (!originalUrl)
      return res.status(400).json({ message: 'Enter a valid web address, like https://example.com.' });

    // retry a few times in the rare case of a short-code collision
    for (let i = 0; i < 5; i++) {
      try {
        const doc = await Url.create({ originalUrl, shortCode: nanoid(7), user: req.userId });
        return res.status(201).json(present(doc));
      } catch (err) {
        if (err.code !== 11000) throw err;
      }
    }
    res.status(500).json({ message: 'Could not generate a unique link. Try again.' });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const docs = await Url.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(docs.map(present));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const doc = await Url.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!doc) return res.status(404).json({ message: 'Link not found.' });
    res.json({ message: 'Link deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
