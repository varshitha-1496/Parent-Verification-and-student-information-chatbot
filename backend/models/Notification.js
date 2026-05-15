const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  type: { type: String, enum: ['exam', 'assignment', 'calendar', 'general', 'alert', 'achievement', 'fee', 'holiday'], required: true },
  title: { type: String, required: true },
  description: String,
  dueDate: Date,
  isForAll: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

notificationSchema.index({ studentId: 1, type: 1 });
notificationSchema.index({ isForAll: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
