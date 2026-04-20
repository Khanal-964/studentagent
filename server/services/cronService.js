const cron         = require('node-cron');
const pool         = require('../config/db');
const emailService = require('./emailService');

// Daily at 8 AM: send reminders for tasks due today
cron.schedule('0 8 * * *', async () => {
  console.log('[Cron] Running daily task reminders...');
  try {
    const [tasks] = await pool.query(
      `SELECT t.*, u.email, u.name
       FROM tasks t
       JOIN users u ON u.id = t.user_id
       WHERE DATE(t.due_date) = CURDATE()
         AND t.status IN ('pending', 'in-progress')`,
    );
    for (const task of tasks) {
      await emailService.sendReminder({
        to: task.email, name: task.name,
        taskTitle: task.title,
        dueDate: 'Today!',
      });
    }
    console.log(`[Cron] Sent ${tasks.length} reminders`);
  } catch (err) {
    console.error('[Cron] Reminder error:', err.message);
  }
});

// Every Sunday at 6 PM: send weekly summary
cron.schedule('0 18 * * 0', async () => {
  console.log('[Cron] Sending weekly summaries...');
  try {
    const [users] = await pool.query('SELECT id, name, email FROM users');
    for (const user of users) {
      const [sessStats] = await pool.query(
        `SELECT COALESCE(SUM(duration_minutes)/60,0) AS hours
         FROM study_sessions
         WHERE user_id = ? AND started_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)`,
        [user.id]
      );
      const [taskStats] = await pool.query(
        `SELECT COUNT(*) as completed FROM tasks
         WHERE user_id = ? AND status = 'completed'
           AND updated_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)`,
        [user.id]
      );
      await emailService.sendWeeklySummary({
        to: user.email, name: user.name,
        stats: {
          hours:     Math.round(sessStats[0].hours * 10) / 10,
          completed: taskStats[0].completed,
          streak:    0,
        },
      });
    }
    console.log(`[Cron] Weekly summaries sent to ${users.length} users`);
  } catch (err) {
    console.error('[Cron] Weekly summary error:', err.message);
  }
});

console.log('✅ Cron jobs scheduled');
