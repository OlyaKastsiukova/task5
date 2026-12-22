const { pool } = require('./db');

async function checkUser(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Please sign in.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT name, status FROM users WHERE id = ?',
      [req.session.userId]
    );
    const user = rows[0];

    if (!user) {
      req.session.destroy(() => {
        res.status(401).json({ error: 'Your account has been deleted.' });
      });
      return;
    }

    if (user.status === 'blocked') {
      req.session.destroy(() => {
        res.status(401).json({ error: 'Your account has been blocked.' });
      });
      return;
    }

    req.user = user;
    next();
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = checkUser;
