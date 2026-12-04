require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const messageRoutes = require('./routes/messages');
const listingRoutes = require('./routes/listings');
const requireAuth = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/messages', requireAuth, messageRoutes);
app.use('/api/listings', listingRoutes); // public: anyone can browse/search

async function startServer() {
  try {
    if (!process.env.MONGODB_URL || !process.env.JWT_SECRET) {
      throw new Error('Missing env variables');
    }

    await mongoose.connect(process.env.MONGODB_URL);
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed: ', error);
    process.exit(1);
  }
}

startServer();