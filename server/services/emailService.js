const nodemailer = require('nodemailer');

const createTransporter = () => nodemailer.createTransport({
  host:   process.env.SMTP_HOST || 'smtp.gmail.com',
  port:   parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Inter, sans-serif; background: #0f0f1a; color: #f0f0ff; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background: #1e1e35; border-radius: 16px; overflow: hidden; border: 1px solid #2a2a4a; }
    .header { background: linear-gradient(135deg, #7c3aed, #3b82f6); padding: 32px; text-align: center; }
    .header h1 { margin: 0; font-size: 1.6rem; color: white; }
    .header p  { margin: 8px 0 0; color: rgba(255,255,255,0.8); font-size: 0.9rem; }
    .body   { padding: 32px; }
    .body p { color: #9090b8; line-height: 1.7; }
    .btn    { display: inline-block; background: linear-gradient(135deg,#7c3aed,#3b82f6); color: white; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: 600; margin-top: 16px; }
    .footer { padding: 20px 32px; border-top: 1px solid #2a2a4a; text-align: center; color: #5a5a80; font-size: 0.75rem; }
    .badge  { display: inline-block; background: rgba(124,58,237,0.2); color: #a78bfa; padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📚 Study<span style="color:#a78bfa">AI</span></h1>
      <p>Your Personal Learning Companion</p>
    </div>
    <div class="body">${content}</div>
    <div class="footer">
      You're receiving this because you use StudyAI. <br>
      © ${new Date().getFullYear()} StudyAI — All rights reserved.
    </div>
  </div>
</body>
</html>`;

exports.sendReminder = async ({ to, name, taskTitle, dueDate }) => {
  if (!process.env.SMTP_USER) { console.log('[Email] SMTP not configured — skipping reminder'); return; }
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"StudyAI" <${process.env.SMTP_USER}>`,
    to,
    subject: `⏰ Reminder: "${taskTitle}" is due soon`,
    html: baseTemplate(`
      <p>Hey <strong style="color:#f0f0ff">${name}</strong>! 👋</p>
      <p>This is a friendly reminder that your task is coming up soon:</p>
      <div style="background:#16162a;border:1px solid #2a2a4a;border-radius:12px;padding:20px;margin:20px 0;">
        <p style="margin:0;font-size:1.1rem;font-weight:600;color:#f0f0ff">📋 ${taskTitle}</p>
        <p style="margin:8px 0 0;color:#9090b8">📅 Due: <strong style="color:#f59e0b">${dueDate}</strong></p>
      </div>
      <p>Stay focused — you've got this! 💪</p>
      <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/planner" class="btn">View My Planner →</a>
    `),
  });
};

exports.sendWeeklySummary = async ({ to, name, stats }) => {
  if (!process.env.SMTP_USER) { console.log('[Email] SMTP not configured — skipping summary'); return; }
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"StudyAI" <${process.env.SMTP_USER}>`,
    to,
    subject: `📊 Your Weekly Study Summary`,
    html: baseTemplate(`
      <p>Hey <strong style="color:#f0f0ff">${name}</strong>! Here's your week in review:</p>
      <div style="display:grid;gap:12px;margin:20px 0;">
        <div style="background:#16162a;border:1px solid #2a2a4a;border-radius:12px;padding:16px;">
          <p style="margin:0;color:#9090b8;font-size:0.85rem">Study Hours</p>
          <p style="margin:4px 0 0;font-size:1.4rem;font-weight:700;color:#7c3aed">${stats.hours || 0}h</p>
        </div>
        <div style="background:#16162a;border:1px solid #2a2a4a;border-radius:12px;padding:16px;">
          <p style="margin:0;color:#9090b8;font-size:0.85rem">Tasks Completed</p>
          <p style="margin:4px 0 0;font-size:1.4rem;font-weight:700;color:#10b981">${stats.completed || 0}</p>
        </div>
        <div style="background:#16162a;border:1px solid #2a2a4a;border-radius:12px;padding:16px;">
          <p style="margin:0;color:#9090b8;font-size:0.85rem">Current Streak</p>
          <p style="margin:4px 0 0;font-size:1.4rem;font-weight:700;color:#f59e0b">🔥 ${stats.streak || 0} days</p>
        </div>
      </div>
      <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard" class="btn">View Dashboard →</a>
    `),
  });
};
