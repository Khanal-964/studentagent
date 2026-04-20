const pool  = require('../config/db');
const { v4: uuidv4 } = require('uuid');

exports.getHabits = async (req, res) => {
  try {
    const [habits] = await pool.query(
      `SELECT h.*,
        COALESCE(streak.streak, 0) AS streak,
        CASE WHEN ci.id IS NOT NULL THEN 1 ELSE 0 END AS checked_today
       FROM habits h
       LEFT JOIN (
         SELECT habit_id, COUNT(*) AS streak
         FROM habit_checkins
         WHERE user_id = ?
         GROUP BY habit_id
       ) streak ON streak.habit_id = h.id
       LEFT JOIN habit_checkins ci
         ON ci.habit_id = h.id AND ci.user_id = ? AND DATE(ci.checked_at) = CURDATE()
       WHERE h.user_id = ?
       ORDER BY h.created_at ASC`,
      [req.user.id, req.user.id, req.user.id]
    );
    res.json({ habits });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch habits' });
  }
};

exports.createHabit = async (req, res) => {
  const { name, target_minutes, color } = req.body;
  if (!name?.trim()) return res.status(400).json({ message: 'Habit name required' });
  try {
    const id = uuidv4();
    await pool.query(
      'INSERT INTO habits (id, user_id, name, target_minutes, color) VALUES (?, ?, ?, ?, ?)',
      [id, req.user.id, name, target_minutes || 30, color || '#7c3aed']
    );
    res.status(201).json({ id, message: 'Habit created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create habit' });
  }
};

exports.deleteHabit = async (req, res) => {
  try {
    await pool.query('DELETE FROM habits WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Habit deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete habit' });
  }
};

exports.checkIn = async (req, res) => {
  const { id } = req.params;
  try {
    const [existing] = await pool.query(
      'SELECT id FROM habit_checkins WHERE habit_id = ? AND user_id = ? AND DATE(checked_at) = CURDATE()',
      [id, req.user.id]
    );
    if (existing.length) return res.status(409).json({ message: 'Already checked in today' });

    const ciId = uuidv4();
    await pool.query(
      'INSERT INTO habit_checkins (id, habit_id, user_id) VALUES (?, ?, ?)',
      [ciId, id, req.user.id]
    );
    res.json({ message: 'Checked in!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Check-in failed' });
  }
};

exports.getStreaks = async (req, res) => {
  try {
    const [data] = await pool.query(
      `SELECT h.name, h.color, COUNT(ci.id) AS total_checkins
       FROM habits h
       LEFT JOIN habit_checkins ci ON ci.habit_id = h.id AND ci.user_id = ?
       WHERE h.user_id = ?
       GROUP BY h.id`,
      [req.user.id, req.user.id]
    );
    res.json({ streaks: data });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch streaks' });
  }
};
