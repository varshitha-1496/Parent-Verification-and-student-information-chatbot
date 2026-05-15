const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  registrationNumber: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  program: { type: String, required: true },
  branch: String,
  semester: { type: Number, required: true },
  year: Number,
  currentCGPA: { type: Number, default: 0 },
  backlogs: { type: Number, default: 0 },
  repeatedSubjects: [String],
  incompleteCourses: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Student', studentSchema);
