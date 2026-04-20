require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Singleton MongoDB Connection for Serverless
let isConnected = false;
const connectDB = async () => {
  if (isConnected) return;
  try {
    const db = await mongoose.connect(process.env.MONGODB_URI);
    isConnected = db.connections[0].readyState;
    console.log('Connected to MongoDB: quakeshield');
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
};

// Routes
const authRoutes = require('./routes/auth');
const dataRoutes = require('./routes/data');

// Apply DB connection helper to all API routes
app.use(async (req, res, next) => {
  await connectDB();
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/data', dataRoutes);

app.get('/api', (req, res) => {
  res.send('QuakeShield API is running (Serverless Mode)');
});

// For local development, we still allow the app to listen if run directly
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5001;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Export the app for Vercel
module.exports = app;
