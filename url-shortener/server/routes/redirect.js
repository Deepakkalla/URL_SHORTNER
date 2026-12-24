const express = require('express');
const Url = require('../models/Url');

const router = express.Router();

router.get('/:code', async (req, res, next) => {
  try {
    // atomic increment: finds the link and counts the visit in one step
    const doc = await Url.findOneAndUpdate(
      { shortCode: req.params.code },
      { $inc: { clicks: 1 }, $set: { lastVisitedAt: new Date() } }
    );
    if (!doc) return res.status(404).send('This short link does not exist.');
    res.redirect(302, doc.originalUrl);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
