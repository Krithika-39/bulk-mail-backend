const express = require('express');
const cors = require('cors');
require('dns').setDefaultResultOrder('ipv4first');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // Parse JSON bodies

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Import  Mail model
const Mail = require('./models/mail'); 

// Set up nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'Gmail', // or your email provider
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// POST endpoint to send bulk emails
app.post('/api/send', async (req, res) => {
  const { subject, body, recipients } = req.body;

  let successCount = 0;
  let failureCount = 0;

  for (const recipient of recipients) {
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: recipient,
        subject,
        text: body,
      });
      successCount++;
    } catch (error) {
      failureCount++;
      console.error(`Failed to send to ${recipient}:`, error);
    }
  }

  // Save email record using your Mail model
  const emailRecord = new Mail({
    subject,
    body,
    recipients,
    status: `Success: ${successCount}, Failed: ${failureCount}`,
  });
  await emailRecord.save();

  res.json({ message: `Emails sent. Success: ${successCount}, Failures: ${failureCount}` });
});

// GET endpoint to fetch email history
app.get('/api/emails', async (req, res) => {
  try {
    const emails = await Mail.find().sort({ date: -1 });
    res.json(emails);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch email history' });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});