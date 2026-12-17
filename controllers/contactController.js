const ContactMessage = require('../models/ContactMessage');
const { asyncHandler } = require('../middleware/errorHandler');

const submitContactMessage = asyncHandler(async (req, res) => {
  const saved = await ContactMessage.create({
    name: req.body.name.trim(),
    email: req.body.email.trim().toLowerCase(),
    message: req.body.message.trim()
  });

  return res.status(201).json({
    id: String(saved._id),
    message: 'Thank you for your message. Our team will review it shortly.'
  });
});

module.exports = { submitContactMessage };
