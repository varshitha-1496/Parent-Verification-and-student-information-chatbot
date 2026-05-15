/**
 * Rule-based intent detection and response generation for the Parent Verification Chatbot.
 * Matches user message to intents and returns appropriate data/response.
 */

const Student = require('../models/Student');
const Parent = require('../models/Parent');
const { AttendanceDetail, OverallAttendance } = require('../models/Attendance');
const { Marks, SemesterGPA } = require('../models/Marks');
const Fee = require('../models/Fee');
const Notification = require('../models/Notification');
const Contact = require('../models/Contact');

// Intent keywords (lowercase) mapped to intent name
const INTENT_KEYWORDS = {
  attendance: ['attendance', 'present', 'absent', 'attendance percentage', 'show attendance'],
  academic_status: ['backlog', 'backlogs', 'academic status', 'repeated', 'incomplete', 'course completion'],
  cgpa: ['cgpa', 'gpa', 'grade', 'marks', 'performance', 'result', 'score'],
  subject_marks: ['subject', 'subject wise', 'marks', 'subject marks'],
  notifications: ['notification', 'exam', 'assignment', 'deadline', 'calendar', 'upcoming', 'events'],
  fee: ['fee', 'fees', 'payment', 'pending', 'financial', 'fee status', 'scholarship'],
  contacts: ['contact', 'faculty', 'advisor', 'help', 'office', 'phone', 'email'],
  insights: ['insight', 'strong', 'weak', 'improvement', 'suggestion', 'analysis', 'performance insight'],
  greeting: ['hi', 'hello', 'hey', 'good morning', 'good evening'],
  thanks: ['thanks', 'thank you', 'bye', 'goodbye']
};

function detectIntent(message) {
  if (!message || typeof message !== 'string') return 'unknown';
  const normalized = message.trim().toLowerCase();
  if (!normalized) return 'unknown';

  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    if (keywords.some(kw => normalized.includes(kw))) return intent;
  }
  return 'unknown';
}

async function getAttendanceResponse(studentId) {
  const [overall, details] = await Promise.all([
    OverallAttendance.find({ studentId }).sort({ semester: -1 }).limit(2).lean(),
    AttendanceDetail.find({ studentId }).sort({ semester: -1 }).limit(10).lean()
  ]);
  const alerts = overall.filter(o => o.overallPercentage < 75).map(o => `Semester ${o.semester}: ${o.overallPercentage}%`);
  return {
    success: true,
    type: 'attendance',
    overall: overall,
    subjectWise: details,
    lowAttendanceAlert: alerts.length ? `⚠️ Low attendance in: ${alerts.join('; ')}` : null
  };
}

async function getAcademicStatusResponse(studentId) {
  const student = await Student.findById(studentId).lean();
  if (!student) return { success: false, message: 'Student not found.' };
  return {
    success: true,
    type: 'academic_status',
    backlogs: student.backlogs,
    repeatedSubjects: student.repeatedSubjects || [],
    incompleteCourses: student.incompleteCourses || [],
    currentCGPA: student.currentCGPA
  };
}

async function getCGPAResponse(studentId) {
  const [student, semesterGPAs] = await Promise.all([
    Student.findById(studentId).lean(),
    SemesterGPA.find({ studentId }).sort({ semester: 1 }).lean()
  ]);
  if (!student) return { success: false, message: 'Student not found.' };
  return {
    success: true,
    type: 'cgpa',
    currentCGPA: student.currentCGPA,
    semesterWise: semesterGPAs
  };
}

async function getSubjectMarksResponse(studentId, semester) {
  const query = { studentId };
  if (semester) query.semester = parseInt(semester, 10);
  const marks = await Marks.find(query).sort({ semester: -1 }).limit(20).lean();
  return { success: true, type: 'subject_marks', marks };
}

async function getNotificationsResponse(studentId) {
  const notifications = await Notification.find({
    $or: [{ studentId }, { isForAll: true }]
  }).sort({ createdAt: -1 }).limit(15).lean();
  return { success: true, type: 'notifications', notifications };
}

async function getFeeResponse(studentId) {
  const fees = await Fee.find({ studentId }).sort({ semester: -1 }).lean();
  const pending = fees.reduce((sum, f) => sum + (f.pendingAmount || 0), 0);
  return {
    success: true,
    type: 'fee',
    feeRecords: fees,
    totalPending: pending,
    scholarshipStatus: fees.some(f => f.scholarshipApplied)
  };
}

async function getContactsResponse() {
  const contacts = await Contact.find().lean();
  return { success: true, type: 'contacts', contacts };
}

async function getInsightsResponse(studentId) {
  const [student, marks] = await Promise.all([
    Student.findById(studentId).lean(),
    Marks.find({ studentId }).sort({ marks: -1 }).lean()
  ]);
  if (!student || !marks.length) {
    return { success: true, type: 'insights', message: 'Insufficient data for insights yet.' };
  }
  const sorted = [...marks].sort((a, b) => a.marks - b.marks);
  const strong = sorted.slice(-3).map(m => m.subjectName);
  const weak = sorted.slice(0, 3).map(m => m.subjectName);
  return {
    success: true,
    type: 'insights',
    strongSubjects: strong,
    weakSubjects: weak,
    suggestion: 'Focus on consistent revision for weaker subjects and maintain performance in stronger ones.'
  };
}

async function handleIntent(intent, studentId, message) {
  switch (intent) {
    case 'attendance':
      return getAttendanceResponse(studentId);
    case 'academic_status':
      return getAcademicStatusResponse(studentId);
    case 'cgpa':
      return getCGPAResponse(studentId);
    case 'subject_marks':
      return getSubjectMarksResponse(studentId);
    case 'notifications':
      return getNotificationsResponse(studentId);
    case 'fee':
      return getFeeResponse(studentId);
    case 'contacts':
      return getContactsResponse();
    case 'insights':
      return getInsightsResponse(studentId);
    case 'greeting':
      return { success: true, type: 'greeting', message: 'Hello! How can I help you today? You can ask about attendance, CGPA, backlogs, fee status, notifications, or contacts.' };
    case 'thanks':
      return { success: true, type: 'thanks', message: 'You\'re welcome! Feel free to ask if you need anything else.' };
    default:
      return {
        success: true,
        type: 'unknown',
        message: 'I can help with: Attendance, CGPA/Marks, Backlogs, Fee status, Notifications, Faculty contacts, and Performance insights. What would you like to know?'
      };
  }
}

async function processMessage(message, studentId) {
  const intent = detectIntent(message);
  return handleIntent(intent, studentId, message);
}

module.exports = { detectIntent, processMessage, INTENT_KEYWORDS };
