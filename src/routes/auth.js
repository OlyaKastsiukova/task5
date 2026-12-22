const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { sendVerificationEmail } = require('../mail');
const checkUser = require('../middleware');

const router = express.Router();

function isEmailValid(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post('/api/login', async (req, res) => {
  let email = req.body.email;
  const password = req.body.password;

  if (!email || !isEmailValid(email.trim())) {
    return res.status(422).json({ error: 'Enter a valid e-mail address.' });
  }
  if (!password) {
    return res.status(422).json({ error: 'Password must not be empty.' });
  }
  email = email.trim().toLowerCase();

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Wrong e-mail or password.' });
    }

    const passwordOk = await bcrypt.compare(password, user.password_hash);
    if (!passwordOk) {
      return res.status(401).json({ error: 'Wrong e-mail or password.' });
    }

    if (user.status === 'blocked') {
      return res.status(403).json({ error: 'Your account is blocked.' });
    }

    await pool.query('UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?', [new Date(), new Date(), user.id]);

    req.session.regenerate((err) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: 'Server error' });
      }
      req.session.userId = user.id;
      res.json({ ok: true });
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/api/register', async (req, res) => {
  let name = req.body.name;
  let email = req.body.email;
  const password = req.body.password;

  if (!name || name.trim() === '') {
    return res.status(422).json({ error: 'Name must not be empty.' });
  }
  if (!email || !isEmailValid(email.trim())) {
    return res.status(422).json({ error: 'Enter a valid e-mail address.' });
  }
  if (!password) {
    return res.status(422).json({ error: 'Password must not be empty.' });
  }
  name = name.trim();
  email = email.trim().toLowerCase();

  try {
    const hash = await bcrypt.hash(password, 10);
    const token = crypto.randomBytes(32).toString('hex');

    await pool.query(
      `INSERT INTO users (name, email, password_hash, verification_token, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, email, hash, token, new Date(), new Date()]
    );
    const user = { name: name, email: email, verificationToken: token };

    sendVerificationEmail(user).catch((err) => {
      console.log('email error:', err.message);
    });

    res.status(201).json({
      message: 'Registration successful. A confirmation link was sent to your e-mail. You can sign in now.',
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'This e-mail is already registered.' });
    }
    console.log(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/verify/:token', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, status FROM users WHERE verification_token = ?', [req.params.token]);
    const user = rows[0];
    if (!user) {
      return res.redirect('/login?verified=invalid');
    }

    let newStatus = user.status;
    if (user.status === 'unverified') {
      newStatus = 'active';
    }
    await pool.query(
      'UPDATE users SET status = ?, verification_token = NULL, updated_at = ? WHERE id = ?',
      [newStatus, new Date(), user.id]
    );

    res.redirect('/login?verified=ok');
  } catch (err) {
    console.log(err);
    res.redirect('/login?verified=invalid');
  }
});

router.get('/api/me', checkUser, (req, res) => {
  res.json({ user: req.user });
});

router.post('/api/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

module.exports = router;
