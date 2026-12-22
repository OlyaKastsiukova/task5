require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const { pool, createTables } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', 1);
app.use(express.json());

const sessionStore = new MySQLStore({ createDatabaseTable: true }, pool);

app.use(session({
  store: sessionStore,
  secret: process.env.SESSION_SECRET || 'secret123',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}));

app.use(require('./routes/auth'));
app.use(require('./routes/users'));

const distFolder = path.join(__dirname, '../client/dist');
app.use(express.static(distFolder));
app.get('/{*any}', (req, res) => {
  res.sendFile(path.join(distFolder, 'index.html'));
});

createTables().then(() => {
  app.listen(PORT, () => {
    console.log('Server started on http://localhost:' + PORT);
  });
}).catch((err) => {
  console.log('Cant connect to database', err);
  process.exit(1);
});
