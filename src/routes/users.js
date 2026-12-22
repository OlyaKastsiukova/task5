const express = require('express');
const { pool } = require('../db');
const checkUser = require('../middleware');

const router = express.Router();

router.use('/api/users', checkUser);

function usersText(count) {
  if (count === 1) {
    return '1 user';
  }
  return count + ' users';
}

router.get('/api/users', async (req, res) => {
  try {
    const [users] = await pool.query(
      `SELECT id, name, email, status, last_login_at AS lastLoginAt
       FROM users
       ORDER BY last_login_at IS NULL, last_login_at DESC, created_at DESC`
    );
    res.json({ users: users });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/api/users/block', async (req, res) => {
  const ids = req.body.ids;
  if (!ids || ids.length === 0) {
    return res.status(422).json({ error: 'Select at least one user first.' });
  }

  try {
    const [result] = await pool.query("UPDATE users SET status = 'blocked' WHERE id IN (?)", [ids]);
    res.json({ message: 'Blocked ' + usersText(result.affectedRows) + '.' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/api/users/unblock', async (req, res) => {
  const ids = req.body.ids;
  if (!ids || ids.length === 0) {
    return res.status(422).json({ error: 'Select at least one user first.' });
  }

  try {
    const [result] = await pool.query(
      `UPDATE users SET status = IF(verification_token IS NULL, 'active', 'unverified')
       WHERE id IN (?) AND status = 'blocked'`,
      [ids]
    );
    res.json({ message: 'Unblocked ' + usersText(result.affectedRows) + '.' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/api/users/delete', async (req, res) => {
  const ids = req.body.ids;
  if (!ids || ids.length === 0) {
    return res.status(422).json({ error: 'Select at least one user first.' });
  }

  try {
    const [result] = await pool.query('DELETE FROM users WHERE id IN (?)', [ids]);
    res.json({ message: 'Deleted ' + usersText(result.affectedRows) + '.' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/api/users/delete-unverified', async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM users WHERE status = 'unverified'");
    const count = result.affectedRows;
    if (count === 0) {
      return res.json({ message: 'There are no unverified users.' });
    }
    res.json({ message: 'Deleted ' + usersText(count) + ' with unverified e-mail.' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
