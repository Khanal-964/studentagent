const pool  = require('../config/db');
const { v4: uuidv4 } = require('uuid');

exports.getTasks = async (req, res) => {
  try {
    const [tasks] = await pool.query(
      'SELECT * FROM tasks WHERE user_id = ? ORDER BY due_date ASC, created_at DESC',
      [req.user.id]
    );
    res.json({ tasks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
};

exports.createTask = async (req, res) => {
  const { title, description, subject, priority, due_date, status } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: 'Title is required' });
  try {
    const id = uuidv4();
    await pool.query(
      'INSERT INTO tasks (id, user_id, title, description, subject, priority, due_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, req.user.id, title, description || '', subject || 'Other', priority || 'medium', due_date || null, status || 'pending']
    );
    res.status(201).json({ id, message: 'Task created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create task' });
  }
};

exports.updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, subject, priority, due_date, status } = req.body;
  try {
    const [result] = await pool.query(
      'UPDATE tasks SET title=?, description=?, subject=?, priority=?, due_date=?, status=? WHERE id=? AND user_id=?',
      [title, description, subject, priority, due_date || null, status, id, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update task' });
  }
};

exports.deleteTask = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete task' });
  }
};

exports.getStats = async (req, res) => {
  try {
    const [counts] = await pool.query(
      `SELECT status, COUNT(*) as count FROM tasks WHERE user_id = ? GROUP BY status`,
      [req.user.id]
    );
    res.json({ stats: counts });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
};
