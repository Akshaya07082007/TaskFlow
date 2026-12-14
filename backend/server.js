const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initDatabase, pool } = require('./db');
const tasksRouter = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 5000;

// Allow requests from the configured frontend URL (or any origin if not restricted)
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map((origin) =>
      origin.trim().replace(/\/$/, '')
    )
  : ['http://localhost:5173'];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like curl, Postman, or server-to-server)
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
  })
);

app.use(express.json());

// Root health-check route
app.get('/', (req, res) => {
  res.json({
    message: 'TaskFlow Backend is running successfully!',
    status: 'OK',
  });
});

// Health check endpoint (useful for Render health checks)
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

// Task API routes
app.use('/api/tasks', tasksRouter);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ error: err.message });
  }
  res.status(500).json({ error: 'Internal server error. Please try again later.' });
});

async function startServer() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`TaskFlow backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
