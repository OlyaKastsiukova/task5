const mysql = require('mysql2/promise');

if (!process.env.DATABASE_URL) {
  console.log('no DATABASE_URL in .env file!');
  process.exit(1);
}

let dbOptions = {};
if (process.env.DATABASE_SSL === 'true') {
  dbOptions = { ssl: { rejectUnauthorized: false } };
} else if (process.env.DATABASE_URL.includes('localhost') || process.env.DATABASE_URL.includes('127.0.0.1')) {
  dbOptions = { allowPublicKeyRetrieval: true };
}

const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  timezone: 'Z',
  ...dbOptions,
});

async function createTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id                 INT NOT NULL AUTO_INCREMENT,
      name               VARCHAR(255) NOT NULL,
      email              VARCHAR(255) NOT NULL,
      password_hash      VARCHAR(255) NOT NULL,
      status             ENUM('unverified', 'active', 'blocked') NOT NULL DEFAULT 'unverified',
      verification_token VARCHAR(64) NULL,
      last_login_at      DATETIME NULL,
      created_at         DATETIME NOT NULL,
      updated_at         DATETIME NOT NULL,
      PRIMARY KEY (id),
      UNIQUE INDEX users_email_unique_idx (email),
      INDEX users_verification_token_idx (verification_token)
    )
  `);
}

module.exports = { pool, createTables };
