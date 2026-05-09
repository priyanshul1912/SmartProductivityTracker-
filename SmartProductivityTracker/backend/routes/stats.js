const express = require('express');
const router = express.Router();
const DailyStat = require('../models/DailyStat');
const Task = require('../models/Task');

// GET last 7 days stats
router.get('/weekly', async (req, res) => {
  try {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().slice(0, 10));
    }
    const stats = await DailyStat.find({ date: { $in: days } });
    const result = days.map(date => ({
      date,
      label: new Date(date + 'T12:00:00').toLocaleDateString('en', { weekday: 'short' }),
      stats: stats.find(s => s.date === date) || { workMinutes: 0, breakMinutes: 0, tasksCompleted: 0, pomodoroSessions: 0, breaksTaken: 0 }
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET today's stats
router.get('/today', async (req, res) => {
  try {
    const date = new Date().toISOString().slice(0, 10);
    let stat = await DailyStat.findOne({ date });
    if (!stat) stat = { date, workMinutes: 0, breakMinutes: 0, tasksCompleted: 0, pomodoroSessions: 0, breaksTaken: 0 };

    const tasks = await Task.find({ date });
    res.json({ ...stat.toObject ? stat.toObject() : stat, totalTasks: tasks.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH update today's stats
router.patch('/today', async (req, res) => {
  try {
    const date = new Date().toISOString().slice(0, 10);
    const stat = await DailyStat.findOneAndUpdate(
      { date },
      { $inc: req.body },
      { upsert: true, new: true }
    );
    res.json(stat);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
