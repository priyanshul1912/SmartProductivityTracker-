const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, default: 'work' },
  priority: { type: String, default: 'medium' },
  estimatedMins: { type: Number, default: 30 },
  completed: { type: Boolean, default: false },
  date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  completedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);
