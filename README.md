# Task 5 - User Management

Server: Node.js, Express, MySQL (mysql2, plain SQL queries)
Client: React + Ant Design (Vite)

## How to run

1. Install Node.js and MySQL
2. Create database: `CREATE DATABASE task5;`
3. Copy `.env.example` to `.env` and write your `DATABASE_URL` there, for example `mysql://root:password@localhost:3306/task5`
4. `npm install`
5. `npm run build`
6. `npm start` and open http://localhost:3000

Tables are created automatically when server starts. If `BREVO_API_KEY` is empty the confirmation link is printed in the console.

## E-mails (Brevo HTTP API)

Confirmation e-mails are sent through the Brevo HTTP API (free plan, 300 e-mails per day). HTTP is used instead of SMTP because free hosts often block SMTP ports.

1. Sign up at brevo.com (free).
2. Senders, Domains & Dedicated IPs > Senders: add your e-mail as a sender and confirm it.
3. SMTP & API > API Keys: create an API key.
4. Put in .env:

```
BREVO_API_KEY=your api key
MAIL_FROM=the sender e-mail you confirmed
```

## Deploy

I used Render (render.yaml) and free MySQL from Aiven. In Render set DATABASE_URL, APP_URL, BREVO_API_KEY, MAIL_FROM.
