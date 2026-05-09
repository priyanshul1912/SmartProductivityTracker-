const mongoose = require('mongoose');

const BreakLogSchema = new mongoose.Schema({
  type: { type: String, required: true },
  durationMins: { type: Number, required: true },
  date: { type: String, default: () => new Date().toISOString().slice(0, 10) }
}, { timestamps: true });

module.exports = mongoose.model('BreakLog', BreakLogSchema);
