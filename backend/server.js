
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');

const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api', apiRoutes);

// 404 Handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Export for Serverless
module.exports = app;

// Start only if run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`
  🚀 WRC Backend Server running on port ${PORT}
  -------------------------------------------
  API URL: http://localhost:${PORT}/api
  Database: ${process.env.FIREBASE_SERVICE_ACCOUNT ? 'Firebase (Production)' : 'In-Memory (Mock/Dev)'}
  `);
  });
}
