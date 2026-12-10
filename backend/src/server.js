const express = require('express');
const cors = require('cors');
require('./db'); // Initializes SQLite tables & seed data

const authRoutes = require('./routes/authRoutes');
const gymRoutes = require('./routes/gymRoutes');
const groupRoutes = require('./routes/groupRoutes');
const storeRoutes = require('./routes/storeRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'IronHub MVC API' }));
app.use('/api/auth', authRoutes);
app.use('/api', gymRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api', storeRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`IronHub MVC API running on http://localhost:${PORT}`);
});