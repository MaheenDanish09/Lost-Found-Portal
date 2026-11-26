require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const app = express();
const server = http.createServer(app);
const origin = process.env.CLIENT_URL || 'http://localhost:5173';
const io = new Server(server, { cors: { origin } });
require('./socket')(io);
app.set('io', io);

app.use(cors({ origin }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/lostfound', require('./routes/lostfound'));
app.use('/api/complaints', require('./routes/complaints'));
app.use('/api/volunteers', require('./routes/volunteers'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.get('/api/health', (req, res) => res.json({ ok: true }));

connectDB()
  .then(() => server.listen(process.env.PORT || 5000, () => console.log('Server running')))
  .catch((e) => { console.error('DB connection failed:', e.message); process.exit(1); });
