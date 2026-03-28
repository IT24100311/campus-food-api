const express = require('express');
const MenuItem = require('../models/MenuItem');
const router = express.Router();

// POST /menu-items (create)
router.post('/', async (req, res) => {
  try {
    const item = new MenuItem(req.body);
    const saved = await item.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('Error creating menu item: - menuItems.js:12', err.message);
    res.status(400).json({ error: err.message });
  }
});

// GET /menu-items (list all)
router.get('/', async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error('Error fetching menu items: - menuItems.js:23', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;