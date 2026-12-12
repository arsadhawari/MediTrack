const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { store, ensureSeeded } = require('../services/store');
const { authMiddleware, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    age: user.age,
    bloodGroup: user.bloodGroup,
    phone: user.phone,
    emergencyContact: user.emergencyContact
  };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, age, bloodGroup, phone, emergencyContact } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await store.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await store.createUser({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      age: Number(age) || 25,
      bloodGroup: bloodGroup || 'O+',
      phone: phone || '',
      emergencyContact: emergencyContact || ''
    });

    const token = jwt.sign({ userId: String(user._id), email: user.email }, JWT_SECRET, {
      expiresIn: '7d'
    });

    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to register user.', error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await store.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (['arshad@gmail.com', 'ayesha@gmail.com', 'imran@gmail.com'].includes(user.email)) {
      const meds = await store.listMedicines(String(user._id));
      if (meds.length === 0) {
        await ensureSeeded();
      }
    }

    const token = jwt.sign({ userId: String(user._id), email: user.email }, JWT_SECRET, {
      expiresIn: '7d'
    });

    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to log in.', error: err.message });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await store.findUserById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load profile.' });
  }
});

router.put('/me', authMiddleware, async (req, res) => {
  try {
    const { name, age, bloodGroup, phone, emergencyContact } = req.body;
    const updated = await store.updateUser(req.userId, {
      ...(name ? { name: name.trim() } : {}),
      ...(age !== undefined ? { age: Number(age) } : {}),
      ...(bloodGroup ? { bloodGroup } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(emergencyContact !== undefined ? { emergencyContact } : {})
    });
    if (!updated) return res.status(404).json({ message: 'User not found.' });
    return res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update profile.' });
  }
});

module.exports = router;
