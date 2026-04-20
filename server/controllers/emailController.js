const emailService = require('../services/emailService');

exports.configure = async (req, res) => {
  // In production, save SMTP config to DB per user
  res.json({ message: 'Email configuration saved. Update server/.env for persistent SMTP settings.' });
};

exports.sendReminder = async (req, res) => {
  const { taskTitle, dueDate } = req.body;
  try {
    await emailService.sendReminder({
      to:        req.user.email,
      name:      req.user.name,
      taskTitle,
      dueDate,
    });
    res.json({ message: 'Reminder sent!' });
  } catch (err) {
    console.error('Email error:', err.message);
    res.status(500).json({ message: 'Failed to send email: ' + err.message });
  }
};

exports.sendWeeklySummary = async (req, res) => {
  const { stats } = req.body;
  try {
    await emailService.sendWeeklySummary({
      to:    req.user.email,
      name:  req.user.name,
      stats: stats || {},
    });
    res.json({ message: 'Weekly summary sent!' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send summary: ' + err.message });
  }
};
