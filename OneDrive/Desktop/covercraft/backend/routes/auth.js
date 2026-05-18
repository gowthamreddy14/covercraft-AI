const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || 'placeholder');

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide all fields' });
    }

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, error: 'User already exists with this email' });
    }

    user = new User({
      name,
      email,
      password
    });

    await user.save();

    // Create Token
    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret_fallback', {
      expiresIn: '7d'
    });

    res.status(201).json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error('[Auth/Register Error]', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide email and password' });
    }

    // Check for user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Validate password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Create Token
    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret_fallback', {
      expiresIn: '7d'
    });

    res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error('[Auth/Login Error]', err.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @route   POST /api/auth/google
// @desc    Authenticate with Google
// @access  Public
router.post('/google', async (req, res) => {
  try {
    const { token } = req.body;
    
    // In production with a real Client ID, this will verify the token.
    // If you haven't set a real Client ID, verification will fail, so we catch it.
    let payload;
    try {
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (verifyError) {
      console.error('[Auth/Google Verify Error]', verifyError.message);
      // Fallback for development if client ID is placeholder, usually you'd reject here.
      // But we reject since we cannot trust unverified tokens.
      return res.status(401).json({ success: false, error: 'Invalid Google Token. Please configure GOOGLE_CLIENT_ID.' });
    }

    const { email, name, sub: googleId } = payload;

    // Check if user exists
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        name,
        email,
        googleId
        // password is omitted because it's optional now
      });
      await user.save();
    } else if (!user.googleId) {
      // Link account
      user.googleId = googleId;
      await user.save();
    }

    // Create Token
    const jwtPayload = { user: { id: user.id } };
    const jwtToken = jwt.sign(jwtPayload, process.env.JWT_SECRET || 'secret_fallback', {
      expiresIn: '7d'
    });

    res.json({
      success: true,
      token: jwtToken,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error('[Auth/Google Error]', err.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
