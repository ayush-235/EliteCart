import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { getUsers, addUser, findUserByEmail, findUserById, updateUser } from '../db.js';
import { auth, JWT_SECRET } from '../middleware/auth.js';

const router = Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (role && !['customer', 'seller'].includes(role)) {
      return res.status(400).json({ message: 'Role must be customer or seller.' });
    }

    const existingUser = findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      id: crypto.randomUUID(),
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'customer',
      addresses: []
    };

    addUser(user);

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    const { password: _, ...userWithoutPassword } = user;

    res.status(201).json({ token, user: userWithoutPassword });
  } catch (err) {
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    const { password: _, ...userWithoutPassword } = user;

    res.json({ token, user: userWithoutPassword });
  } catch (err) {
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// Get current user profile
router.get('/me', auth, (req, res) => {
  try {
    const user = findUserById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Add address
router.post('/address', auth, (req, res) => {
  try {
    const { label, fullName, phone, street, city, state, zip } = req.body;

    if (!label || !fullName || !phone || !street || !city || !state || !zip) {
      return res.status(400).json({ message: 'All address fields are required.' });
    }

    const user = findUserById(req.user.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const address = { id: crypto.randomUUID(), label, fullName, phone, street, city, state, zip };
    user.addresses.push(address);
    updateUser(user.id, { addresses: user.addresses });

    res.status(201).json({ addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Delete address
router.delete('/address/:addressId', auth, (req, res) => {
  try {
    const user = findUserById(req.user.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.addresses = user.addresses.filter(a => a.id !== req.params.addressId);
    updateUser(user.id, { addresses: user.addresses });

    res.json({ addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

export default router;
