const express = require('express');
const router = express.Router();
const WorkSession = require('../models/WorkSession');
const DailyStat = require('../models/DailyStat');

// GET today's sessions
router.get('/', async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().slice(0, 10);
    const sessions = await WorkSession.find({ date }).sort({ createdAt: -1 }).limit(10);
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST start session
router.post('/', async (req, res) => {
  try {
    const session = await WorkSession.create({});
    res.status(201).json(session);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH end session + update daily stats
router.patch('/:id/end', async (req, res) => {
  try {
    const session = await WorkSession.findById(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const end = new Date();
    const durationMins = Math.round((end - session.start) / 60000);
    await WorkSession.findByIdAndUpdate(req.params.id, { end, durationMins });

    // Update daily stats
    await DailyStat.findOneAndUpdate(
      { date: session.date },
      { $inc: { workMinutes: durationMins, pomodoroSessions: 1 } },
      { upsert: true, new: true }
    );

    res.json({ durationMins });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
