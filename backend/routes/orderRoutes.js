import { Router } from 'express';
import crypto from 'crypto';
import { addOrder, getOrders, findOrderById, updateOrder, findProductById, updateProduct, getProducts } from '../db.js';
import { auth, sellerAuth } from '../middleware/auth.js';

const router = Router();

// Create order (customer only)
router.post('/', auth, (req, res) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Only customers can place orders.' });
    }

    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ message: 'Order must contain at least one item.' });
    }
    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required.' });
    }
    if (!paymentMethod) {
      return res.status(400).json({ message: 'Payment method is required.' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = findProductById(item.productId);
      if (!product) {
        return res.status(400).json({ message: `Product ${item.productId} not found.` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}.` });
      }

      const lineTotal = product.price * item.quantity;
      totalAmount += lineTotal;

      orderItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.images[0] || '',
        sellerId: product.sellerId
      });

      // Reduce stock
      updateProduct(product.id, { stock: product.stock - item.quantity });
    }

    const order = {
      id: crypto.randomUUID(),
      customerId: req.user.userId,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      paymentStatus: 'completed',
      orderStatus: 'pending',
      totalAmount: Math.round(totalAmount * 100) / 100,
      createdAt: new Date().toISOString()
    };

    addOrder(order);
    res.status(201).json({ order });
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(500).json({ message: 'Server error creating order.' });
  }
});

// Get customer's orders
router.get('/', auth, (req, res) => {
  try {
    const orders = getOrders()
      .filter(o => o.customerId === req.user.userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching orders.' });
  }
});

// Get seller's orders (orders containing their products)
router.get('/seller', sellerAuth, (req, res) => {
  try {
    const allOrders = getOrders();
    const sellerOrders = allOrders
      .filter(order => order.items.some(item => item.sellerId === req.user.userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ orders: sellerOrders });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching seller orders.' });
  }
});

// Update order status (seller only)
router.put('/:id/status', sellerAuth, (req, res) => {
  try {
    const order = findOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Verify seller has products in this order
    const hasProducts = order.items.some(item => item.sellerId === req.user.userId);
    if (!hasProducts) {
      return res.status(403).json({ message: 'You can only update orders containing your products.' });
    }

    const { status } = req.body;
    if (!['pending', 'shipped', 'delivered'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be pending, shipped, or delivered.' });
    }

    const updated = updateOrder(order.id, { orderStatus: status });
    res.json({ order: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating order.' });
  }
});

export default router;
