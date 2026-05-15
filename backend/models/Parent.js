const mongoose = require('mongoose');

const parentSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: String,
  relation: { type: String, default: 'Parent' },
  isVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

parentSchema.index({ studentId: 1 });
parentSchema.index({ phone: 1 });

module.exports = mongoose.model('Parent', parentSchema);
