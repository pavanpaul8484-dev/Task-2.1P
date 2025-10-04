// server.js
require('dotenv').config();
const express = require('express');
const sgMail = require('@sendgrid/mail');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Verify API key & sender
if (!process.env.SENDGRID_API_KEY) {
  console.error('ERROR: SENDGRID_API_KEY missing in .env');
  process.exit(1);
}
if (!process.env.SENDER_EMAIL) {
  console.error('ERROR: SENDER_EMAIL missing in .env');
  process.exit(1);
}

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Subscribe route
app.post('/subscribe', async (req, res) => {
  const { email, name } = req.body;
  if (!email) {
    return res.status(400).send('❌ Email is required.');
  }

  const msg = {
    to: email,
    from: process.env.SENDER_EMAIL,
    subject: 'Welcome to DEV@Deakin!',
    text: `Hi ${name || 'there'},\n\nWelcome to DEV@Deakin — we’re glad you joined us!`,
    html: `<p>Hi ${name || 'there'},</p><p><strong>Welcome to DEV@Deakin</strong> — we’re glad you joined us!</p>`
  };

  try {
    await sgMail.send(msg);
    return res.send('✅ Welcome email sent! Check your inbox.');
  } catch (err) {
    console.error('SendGrid error:', err);
    return res.status(500).send('❌ Failed to send email.');
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
