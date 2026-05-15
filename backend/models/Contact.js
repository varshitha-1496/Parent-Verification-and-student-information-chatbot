const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  role: { type: String, required: true },
  name: { type: String, required: true },
  designation: String,
  phone: String,
  email: String,
  department: String,
  isClassAdvisor: { type: Boolean, default: false }
});

module.exports = mongoose.model('Contact', contactSchema);
