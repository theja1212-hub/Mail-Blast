const express = require('express');
const router = express.Router();
const multer = require('multer');
const XLSX = require('xlsx');
const nodemailer = require('nodemailer');
const EmailLog = require('../models/Email');
const { protect } = require('../middleware/auth');

// Multer setup: store in memory
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];
    if (allowed.includes(file.mimetype) || file.originalname.match(/\.(xlsx|xls|csv)$/i)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel/CSV files are allowed'));
    }
  }
});

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
    tls: { rejectUnauthorized: false }
  });
};

// Email validation regex
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());

// POST /api/email/parse-excel — Extract emails from uploaded Excel/CSV
router.post('/parse-excel', protect, upload.single('file'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const allEmails = new Set();

    // Search every sheet for email-looking values
    workbook.SheetNames.forEach((sheetName) => {
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

      data.forEach((row) => {
        row.forEach((cell) => {
          const val = String(cell).trim();
          if (isValidEmail(val)) {
            allEmails.add(val.toLowerCase());
          }
        });
      });
    });

    const emails = Array.from(allEmails);
    if (emails.length === 0) {
      return res.status(400).json({ message: 'No valid email addresses found in the file' });
    }

    res.json({ emails, count: emails.length });
  } catch (err) {
    res.status(500).json({ message: 'Failed to parse file', error: err.message });
  }
});

// POST /api/email/send — Send bulk emails
router.post('/send', protect, async (req, res) => {
  try {
    const { subject, body, recipients } = req.body;

    if (!subject || !body || !recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({ message: 'Subject, body, and recipients are required' });
    }

    const validRecipients = recipients.filter(isValidEmail);
    if (validRecipients.length === 0) {
      return res.status(400).json({ message: 'No valid email addresses provided' });
    }

    const transporter = createTransporter();
    const results = [];

    // Send emails one by one to track individual success/failure
    for (const email of validRecipients) {
      try {
        await transporter.sendMail({
          from: `"Bulk Mailer" <${process.env.EMAIL_USER}>`,
          to: email,
          subject,
          html: body.replace(/\n/g, '<br>')
        });
        results.push({ email, status: 'sent' });
      } catch (err) {
        results.push({ email, status: 'failed', error: err.message });
      }
    }

    const successCount = results.filter(r => r.status === 'sent').length;
    const failCount = results.filter(r => r.status === 'failed').length;

    // Save to MongoDB
    await EmailLog.create({
      subject,
      body,
      recipients: results,
      totalRecipients: results.length,
      successCount,
      failCount,
      sentBy: req.user._id
    });

    res.json({
      message: `Emails processed: ${successCount} sent, ${failCount} failed`,
      successCount,
      failCount,
      totalRecipients: results.length,
      results
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error while sending emails', error: err.message });
  }
});

// GET /api/email/history — Get email history
router.get('/history', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      EmailLog.find({ sentBy: req.user._id })
        .sort({ sentAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      EmailLog.countDocuments({ sentBy: req.user._id })
    ]);

    res.json({
      logs,
      total,
      page,
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch history', error: err.message });
  }
});

// GET /api/email/history/:id — Get single email log
router.get('/history/:id', protect, async (req, res) => {
  try {
    const log = await EmailLog.findOne({ _id: req.params.id, sentBy: req.user._id });
    if (!log) return res.status(404).json({ message: 'Log not found' });
    res.json(log);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch log', error: err.message });
  }
});

module.exports = router;
