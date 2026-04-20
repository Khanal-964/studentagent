const pool  = require('../config/db');
const { v4: uuidv4 } = require('uuid');

exports.startSession = async (req, res) => {
  try {
    const id = uuidv4();
    await pool.query(
      'INSERT INTO study_sessions (id, user_id, started_at) VALUES (?, ?, NOW())',
      [id, req.user.id]
    );
    res.status(201).json({ id, message: 'Session started' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to start session' });
  }
};

exports.stopSession = async (req, res) => {
  const { id } = req.params;
  const { subject } = req.body;
  try {
    await pool.query(
      `UPDATE study_sessions
       SET ended_at = NOW(),
           duration_minutes = TIMESTAMPDIFF(MINUTE, started_at, NOW()),
           subject = ?
       WHERE id = ? AND user_id = ? AND ended_at IS NULL`,
      [subject || 'General', id, req.user.id]
    );
    res.json({ message: 'Session stopped' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to stop session' });
  }
};

exports.getStats = async (req, res) => {
  try {
    const [daily] = await pool.query(
      `SELECT DATE(started_at) as date, SUM(duration_minutes) as minutes
       FROM study_sessions
       WHERE user_id = ? AND started_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) AND ended_at IS NOT NULL
       GROUP BY DATE(started_at)
       ORDER BY date ASC`,
      [req.user.id]
    );
    const [total] = await pool.query(
      'SELECT SUM(duration_minutes) as total FROM study_sessions WHERE user_id = ? AND ended_at IS NOT NULL',
      [req.user.id]
    );
    res.json({ daily, total: total[0].total || 0 });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
};
