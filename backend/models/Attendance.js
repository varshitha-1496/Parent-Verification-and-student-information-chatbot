const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  semester: { type: Number, required: true },
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  totalClasses: { type: Number, required: true },
  attended: { type: Number, required: true },
  percentage: { type: Number, required: true }
});

attendanceSchema.index({ studentId: 1, semester: 1 });

const overallAttendanceSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  semester: { type: Number, required: true },
  overallPercentage: { type: Number, required: true },
  totalSubjects: Number,
  lowAttendanceSubjects: [String]
});

overallAttendanceSchema.index({ studentId: 1, semester: 1 });

const AttendanceDetail = mongoose.model('AttendanceDetail', attendanceSchema);
const OverallAttendance = mongoose.model('OverallAttendance', overallAttendanceSchema);

module.exports = { AttendanceDetail, OverallAttendance };
