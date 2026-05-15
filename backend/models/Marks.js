const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  semester: { type: Number, required: true },
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  marks: { type: Number, required: true },
  maxMarks: { type: Number, default: 100 },
  grade: String,
  sgpa: Number
});

marksSchema.index({ studentId: 1, semester: 1 });

const semesterGPASchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  semester: { type: Number, required: true },
  sgpa: { type: Number, required: true },
  cgpa: { type: Number, required: true }
});

semesterGPASchema.index({ studentId: 1 });

const Marks = mongoose.model('Marks', marksSchema);
const SemesterGPA = mongoose.model('SemesterGPA', semesterGPASchema);

module.exports = { Marks, SemesterGPA };
