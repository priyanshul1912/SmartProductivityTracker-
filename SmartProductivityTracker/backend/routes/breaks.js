const express = require('express');
const router = express.Router();
const BreakLog = require('../models/BreakLog');
const DailyStat = require('../models/DailyStat');

// GET today's breaks
router.get('/', async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().slice(0, 10);
    const breaks = await BreakLog.find({ date }).sort({ createdAt: -1 });
    res.json(breaks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST log break + update daily stats
router.post('/', async (req, res) => {
  try {
    const { type, durationMins } = req.body;
    const date = new Date().toISOString().slice(0, 10);
    const breakLog = await BreakLog.create({ type, durationMins, date });

    await DailyStat.findOneAndUpdate(
      { date },
      { $inc: { breakMinutes: durationMins, breaksTaken: 1 } },
      { upsert: true, new: true }
    );

    res.status(201).json(breakLog);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
