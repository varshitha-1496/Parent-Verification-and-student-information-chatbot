const express = require('express');
const router = express.Router();
const fs = require('fs');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const Otp = require('../models/Otp');
const { sendOtp } = require('../services/sms');

// In-memory session store: sessionId -> { studentId, parentId, verifiedAt }
// For production use Redis or signed cookies
const sessions = new Map();

const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

function getSession(sessionId) {
  const s = sessions.get(sessionId);
  if (!s) return null;
  if (Date.now() - s.verifiedAt > SESSION_DURATION_MS) {
    sessions.delete(sessionId);
    return null;
  }
  return s;
}

// Step 1: Verify student registration number exists
router.post('/verify-registration', async (req, res) => {
  try {
    const { registrationNumber } = req.body;
    if (!registrationNumber || !registrationNumber.trim()) {
      return res.status(400).json({ success: false, message: 'Registration number is required.' });
    }
    const student = await Student.findOne({
      registrationNumber: registrationNumber.trim().toUpperCase()
    });
    if (!student) {
      return res.status(404).json({ success: false, message: 'No student found with this registration number.' });
    }
    const parent = await Parent.findOne({ studentId: student._id });
    if (!parent) {
      return res.status(404).json({ success: false, message: 'No parent is registered for this student.' });
    }
    res.json({
      success: true,
      message: 'Registration number verified. Please enter the registered parent phone number.',
      nextStep: 'phone',
      maskedPhone: parent.phone ? parent.phone.slice(-4).padStart(parent.phone.length, '*') : null
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Step 2: Verify parent phone number
router.post('/verify-phone', async (req, res) => {
  try {
    const { registrationNumber, phone } = req.body;
    if (!registrationNumber || !phone) {
      return res.status(400).json({ success: false, message: 'Registration number and phone are required.' });
    }
    const student = await Student.findOne({
      registrationNumber: registrationNumber.trim().toUpperCase()
    });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Invalid registration number.' });
    }
    const parent = await Parent.findOne({
      studentId: student._id,
      phone: phone.trim().replace(/\s/g, '')
    });
    if (!parent) {
      return res.status(401).json({ success: false, message: 'Phone number does not match our records.' });
    }
    res.json({
      success: true,
      message: 'Phone verified. You may request an OTP for extra security or proceed to chat.',
      nextStep: 'otp_optional',
      studentId: student._id.toString(),
      parentId: parent._id.toString()
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Request OTP (for demo we generate 6-digit and store; in production send via SMS API)
router.post('/request-otp', async (req, res) => {
  try {
    const { registrationNumber, phone } = req.body;
    if (!registrationNumber || !phone) {
      return res.status(400).json({ success: false, message: 'Registration number and phone are required.' });
    }
    const student = await Student.findOne({
      registrationNumber: registrationNumber.trim().toUpperCase()
    });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Invalid registration number.' });
    }
    const parent = await Parent.findOne({
      studentId: student._id,
      phone: phone.trim().replace(/\s/g, '')
    });
    if (!parent) {
      return res.status(401).json({ success: false, message: 'Phone number does not match.' });
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    await Otp.deleteMany({ phone: parent.phone });
    await Otp.create({
      phone: parent.phone,
      otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    // OTP in terminal for testing / when SMS is not configured
    console.log('[OTP] Phone:', parent.phone, '| OTP:', otp, '| Valid for 10 min');
    fs.appendFileSync('otp.log', `[OTP] Phone: ${parent.phone} | OTP: ${otp} | Valid for 10 min\n`);

    const message = `OTP generated: ${otp}. Valid for 10 minutes. (Check terminal for logs)`;

    res.json({
      success: true,
      message
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Verify OTP and create session
router.post('/verify-otp', async (req, res) => {
  try {
    const { registrationNumber, phone, otp } = req.body;
    if (!registrationNumber || !phone || !otp) {
      return res.status(400).json({ success: false, message: 'Registration number, phone and OTP are required.' });
    }
    const student = await Student.findOne({
      registrationNumber: registrationNumber.trim().toUpperCase()
    });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Invalid registration number.' });
    }
    const parent = await Parent.findOne({
      studentId: student._id,
      phone: phone.trim().replace(/\s/g, '')
    });
    if (!parent) {
      return res.status(401).json({ success: false, message: 'Phone number does not match.' });
    }
    const otpRecord = await Otp.findOne({
      phone: parent.phone,
      otp: otp.trim()
    });
    if (!otpRecord) {
      return res.status(401).json({ success: false, message: 'Invalid or expired OTP.' });
    }
    if (new Date() > otpRecord.expiresAt) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(401).json({ success: false, message: 'OTP has expired.' });
    }
    await Otp.deleteOne({ _id: otpRecord._id });
    const sessionId = require('crypto').randomBytes(24).toString('hex');
    sessions.set(sessionId, {
      studentId: student._id.toString(),
      parentId: parent._id.toString(),
      verifiedAt: Date.now()
    });
    res.json({
      success: true,
      message: 'Verification successful. You can now chat to get student information.',
      sessionId,
      studentName: student.name
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Login without OTP (phone-only verification) - create session
router.post('/login', async (req, res) => {
  try {
    const { registrationNumber, phone } = req.body;
    if (!registrationNumber || !phone) {
      return res.status(400).json({ success: false, message: 'Registration number and phone are required.' });
    }
    const student = await Student.findOne({
      registrationNumber: registrationNumber.trim().toUpperCase()
    });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Invalid registration number.' });
    }
    const parent = await Parent.findOne({
      studentId: student._id,
      phone: phone.trim().replace(/\s/g, '')
    });
    if (!parent) {
      return res.status(401).json({ success: false, message: 'Phone number does not match.' });
    }
    const sessionId = require('crypto').randomBytes(24).toString('hex');
    sessions.set(sessionId, {
      studentId: student._id.toString(),
      parentId: parent._id.toString(),
      verifiedAt: Date.now()
    });
    res.json({
      success: true,
      message: 'Logged in successfully. You can now chat to get student information.',
      sessionId,
      studentName: student.name
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Middleware and session getter for use in chat route
function requireAuth(req, res, next) {
  const sessionId = req.headers['x-session-id'] || req.body?.sessionId || req.query?.sessionId;
  if (!sessionId) {
    return res.status(401).json({ success: false, message: 'Session required. Please complete verification.' });
  }
  const session = getSession(sessionId);
  if (!session) {
    return res.status(401).json({ success: false, message: 'Session expired or invalid. Please verify again.' });
  }
  req.session = session;
  next();
}

router.getSession = getSession;
router.requireAuth = requireAuth;

module.exports = router;
