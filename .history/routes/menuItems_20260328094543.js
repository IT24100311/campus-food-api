const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'Menu items route working' });
});

module.exports = router;