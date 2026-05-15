/**
 * Send OTP via SMS using Twilio.
 * Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER in .env.
 */

const twilio = require('twilio');

function normalizePhone(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10 && (digits.startsWith('6') || digits.startsWith('7') || digits.startsWith('8') || digits.startsWith('9'))) {
    return '+91' + digits;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return '+' + digits;
  }
  return digits.startsWith('+') ? phone : '+' + digits;
}

async function sendOtp(phone, otp) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    return { success: false, error: 'SMS not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER in .env' };
  }

  try {
    const client = twilio(accountSid, authToken);
    const to = normalizePhone(phone);
    const message = await client.messages.create({
      body: `Your Student Information verification OTP is: ${otp}. Valid for 10 minutes. Do not share.`,
      from: fromNumber,
      to
    });
    return { success: true, sid: message.sid };
  } catch (err) {
    console.error('Twilio SMS error:', err.message);
    return { success: false, error: err.message };
  }
}

module.exports = { sendOtp, normalizePhone };
