const express = require('express');
const { query } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const result = await query('SELECT key, value FROM site_settings');
    const settings = {};
    result.rows.forEach((r) => { settings[r.key] = r.value; });
    res.json({ data: settings });
  } catch (err) {
    next(err);
  }
});

router.put('/', requireAuth, async (req, res, next) => {
  try {
    const entries = Object.entries(req.body);
    if (entries.some(([, value]) => value !== null && typeof value !== 'string')) {
      return res.status(400).json({ error: 'Settings values must be strings or null' });
    }
    await query(
      `INSERT INTO site_settings (key, value)
       SELECT key, value FROM jsonb_each_text($1::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [JSON.stringify(req.body)]
    );
    const result = await query('SELECT key, value FROM site_settings');
    const settings = {};
    result.rows.forEach((r) => { settings[r.key] = r.value; });
    res.json({ data: settings });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
