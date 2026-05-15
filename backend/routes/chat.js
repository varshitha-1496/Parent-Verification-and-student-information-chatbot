const express = require('express');
const router = express.Router();
const auth = require('./auth');
const { processMessage } = require('../chatbot/intentHandler');

router.post('/message', auth.requireAuth, async (req, res) => {
  try {
    const { message } = req.body;
    const studentId = req.session.studentId;
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, reply: 'Please type a message.' });
    }
    const result = await processMessage(message.trim(), studentId);
    res.json({ success: true, ...result });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({
      success: false,
      reply: 'Something went wrong. Please try again.'
    });
  }
});

module.exports = router;
