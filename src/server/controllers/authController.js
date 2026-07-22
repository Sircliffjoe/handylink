import db from '../config/db.js';
import bcrypt from 'bcryptjs';
import { generateToken } from '../middleware/auth.js';

export const register = async (req, res) => {
  const { full_name, email, password, role = 'client', phone, category_id, tagline, hourly_rate, location } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({ error: 'Full name, email, and password are required' });
  }

  try {
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(full_name)}`;

    const userRes = await db.query(
      `INSERT INTO users (full_name, email, password_hash, role, phone, avatar_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, full_name, email, role, phone, avatar_url, created_at`,
      [full_name, email, hashedPassword, role, phone || null, avatarUrl]
    );

    const user = userRes.rows[0];

    if (role === 'artisan') {
      await db.query(
        `INSERT INTO artisan_profiles (user_id, category_id, tagline, bio, hourly_rate, location, skills)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          user.id,
          category_id || 1,
          tagline || `${full_name} Professional Services`,
          'Certified and reliable artisan ready to fix any home issues cleanly and efficiently.',
          hourly_rate || 30.00,
          location || 'Lagos, NG',
          ['General Repairs', 'Maintenance']
        ]
      );
    }

    const token = generateToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const userRes = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userRes.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = userRes.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    delete user.password_hash;
    const token = generateToken(user);

    res.json({ token, user });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
};

export const getMe = async (req, res) => {
  try {
    const userRes = await db.query(
      `SELECT id, full_name, email, role, phone, avatar_url, created_at FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userRes.rows[0];

    if (user.role === 'artisan') {
      const artRes = await db.query(
        `SELECT ap.*, c.name as category_name 
         FROM artisan_profiles ap 
         LEFT JOIN categories c ON ap.category_id = c.id 
         WHERE ap.user_id = $1`,
        [user.id]
      );
      if (artRes.rows.length > 0) {
        user.artisan_profile = artRes.rows[0];
      }
    }

    res.json(user);
  } catch (err) {
    console.error('GetMe error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};
