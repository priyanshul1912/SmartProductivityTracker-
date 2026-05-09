const mongoose = require('mongoose');

const WorkSessionSchema = new mongoose.Schema({
  start: { type: Date, default: Date.now },
  end: { type: Date, default: null },
  durationMins: { type: Number, default: 0 },
  date: { type: String, default: () => new Date().toISOString().slice(0, 10) }
}, { timestamps: true });

module.exports = mongoose.model('WorkSession', WorkSessionSchema);
