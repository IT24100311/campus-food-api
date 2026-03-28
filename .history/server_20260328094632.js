const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const studentRoutes = require('./routes/students');
const menuItemRoutes = require('./routes/menuItems');
const orderRoutes = require('./routes/orders');
const analyticsRoutes = require('./routes/analytics');

const app = express();
const PORT = 3000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/campus_food_db';

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Campus Food API is running' });
});

app.use('/students', studentRoutes);
app.use('/menu-items', menuItemRoutes);
app.use('/orders', orderRoutes);
app.use('/analytics', analyticsRoutes);

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully - server.js:29');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT} - server.js:31`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error: - server.js:35', err.message);
  });