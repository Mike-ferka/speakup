const express = require('express');
const { createClient } = require('@supabase/supabase-js');

const router = express.Router();
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// GET /api/topics/daily — 3 daily topics (seeded by day-of-year)
router.get('/daily', async (req, res) => {
  try {
    const { data, error } = await supabase.from('topics').select('*');
    if (error) throw error;

    if (!data || data.length === 0) {
      return res.json([]);
    }

    // Deterministic daily rotation based on day-of-year
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    const seed = dayOfYear;
    const shuffled = [...data].sort((a, b) => {
      const ha = ((a.id * 2654435761 + seed * 1234567) >>> 0);
      const hb = ((b.id * 2654435761 + seed * 1234567) >>> 0);
      return ha - hb;
    });

    res.json(shuffled.slice(0, 3));
  } catch (err) {
    console.error('Topics error:', err);
    res.status(500).json({ error: 'Could not load topics' });
  }
});

// GET /api/topics/random — single random topic
router.get('/random', async (req, res) => {
  try {
    const { data, error } = await supabase.from('topics').select('*');
    if (error) throw error;
    if (!data || data.length === 0) return res.json(null);
    const pick = data[Math.floor(Math.random() * data.length)];
    res.json(pick);
  } catch (err) {
    console.error('Random topic error:', err);
    res.status(500).json({ error: 'Could not load topic' });
  }
});

module.exports = router;
