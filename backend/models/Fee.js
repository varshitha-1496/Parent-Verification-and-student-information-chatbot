const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  semester: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  paidAmount: { type: Number, default: 0 },
  pendingAmount: { type: Number, default: 0 },
  status: { type: String, enum: ['paid', 'partial', 'pending'], default: 'pending' },
  lastPaymentDate: Date,
  scholarshipApplied: { type: Boolean, default: false },
  scholarshipAmount: { type: Number, default: 0 },
  paymentHistory: [{
    amount: Number,
    date: Date,
    mode: String
  }]
});

feeSchema.index({ studentId: 1, semester: 1 });

module.exports = mongoose.model('Fee', feeSchema);
