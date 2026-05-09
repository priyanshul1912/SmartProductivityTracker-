const mongoose = require('mongoose');

const DailyStatSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true },
  workMinutes: { type: Number, default: 0 },
  breakMinutes: { type: Number, default: 0 },
  tasksCompleted: { type: Number, default: 0 },
  pomodoroSessions: { type: Number, default: 0 },
  breaksTaken: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('DailyStat', DailyStatSchema);
