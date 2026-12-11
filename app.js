// ระบบบันทึกการเลี้ยงกุ้งรายสัปดาห์ — Node.js + Express + MySQL
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
app.use(express.json({ limit: '5mb' })); // profile pictures are sent as data URLs
app.use(session({
  secret: process.env.SESSION_SECRET || 'change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 30 * 24 * 60 * 60 * 1000 },
}));

app.use('/api', require('./server/routes'));
app.use(express.static(path.join(__dirname, 'public')));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', '404.html')));

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
