require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDatabase, getIsMongoConnected } = require('./config/db');
const { ensureSeeded } = require('./services/store');

const authRoutes = require('./routes/auth');
const medicineRoutes = require('./routes/medicines');
const doseRoutes = require('./routes/doses');
const dashboardRoutes = require('./routes/dashboard');
const patientRoutes = require('./routes/patients');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:') ||
        origin.endsWith('.vercel.app') ||
        origin.endsWith('.onrender.com') ||
        allowedOrigins.includes(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true
  })
);
app.use(express.json());

let initPromise = null;
async function initOnce() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDatabase();
      await ensureSeeded();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

app.use(async (req, res, next) => {
  try {
    await initOnce();
    next();
  } catch (err) {
    res.status(500).json({ message: 'Server initialization failed', error: err.message });
  }
});

app.get('/', (req, res) => {
  res.json({
    app: 'MediTrack Backend API',
    status: 'running',
    health: '/api/health',
    database: getIsMongoConnected() ? 'mongodb' : 'json-datastore'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'MediTrack API',
    database: getIsMongoConnected() ? 'mongodb' : 'json-datastore'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/doses', doseRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/patients', patientRoutes);

app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

if (require.main === module) {
  initOnce().then(() => {
    app.listen(PORT, () => {
      console.log(`MediTrack Backend API running on http://localhost:${PORT}`);
    });
  });
}

module.exports = app;
