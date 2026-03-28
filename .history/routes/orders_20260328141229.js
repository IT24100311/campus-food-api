const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Student = require('../models/Student');
const router = express.Router();

// Helper: calculate total price
async function calculateTotalPrice(items) {
  const menuItemIds = items.map(item => item.menuItem);

  const menuItems = await MenuItem.find({
    _id: { $in: menuItemIds }
  });

  const priceMap = {};
  menuItems.forEach(item => {
    priceMap[item._id.toString()] = item.price;
  });

  let total = 0;

  for (const item of items) {
    const menuItemId = item.menuItem.toString();
    const price = priceMap[menuItemId];

    if (price === undefined) {
      throw new Error(`Invalid menuItem ID: ${menuItemId}`);
    }

    total += price * item.quantity;
  }

  return total;
}

// POST /orders - place order
router.post('/', async (req, res) => {
  try {
    const { student, items } = req.body;

    if (!student) {
      return res.status(400).json({ error: 'Student is required' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'At least one item is required' });
    }

    const existingStudent = await Student.findById(student);
    if (!existingStudent) {
      return res.status(400).json({ error: 'Invalid student ID' });
    }

    const totalPrice = await calculateTotalPrice(items);

    const order = new Order({
      student,
      items,
      totalPrice,
      status: 'PLACED'
    });

    const saved = await order.save();

    const populatedOrder = await Order.findById(saved._id)
      .populate('student')
      .populate('items.menuItem');

    res.status(201).json(populatedOrder);
  } catch (err) {
    console.error('Error creating order: - orders.js:71', err.message);
    res.status(400).json({ error: err.message });
  }
});

// GET /orders - list orders with pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('student')
      .populate('items.menuItem');

    const totalOrders = await Order.countDocuments();
    const totalPages = Math.ceil(totalOrders / limit);

    res.json({
      page,
      limit,
      totalOrders,
      totalPages,
      orders
    });
  } catch (err) {
    console.error('Error fetching orders: - orders.js:101', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /orders/:id - get order by ID
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('student')
      .populate('items.menuItem');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (err) {
    console.error('Error fetching order: - orders.js:119', err.message);
    res.status(400).json({ error: 'Invalid order ID' });
  }
});

// PATCH /orders/:id/status - update status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['PLACED', 'PREPARING', 'DELIVERED', 'CANCELLED'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('student')
      .populate('items.menuItem');

    if (!updatedOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(updatedOrder);
  } catch (err) {
    console.error('Error updating order status: - orders.js:148', err.message);
    res.status(400).json({ error: err.message });
  }
});

// DELETE /orders/:id - delete order
router.delete('/:id', async (req, res) => {
  try {
    const deletedOrder = await Order.findByIdAndDelete(req.params.id);

    if (!deletedOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    console.error('Error deleting order: - orders.js:164', err.message);
    res.status(400).json({ error: 'Invalid order ID' });
  }
});

module.exports = router;