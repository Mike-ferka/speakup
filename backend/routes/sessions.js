const express = require('express');
const { createClient } = require('@supabase/supabase-js');

const router = express.Router();
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// POST /api/sessions — save a completed session
router.post('/', async (req, res) => {
  const { userId, topic, transcript, durationSeconds, scores } = req.body;

  if (!userId || !transcript) {
    return res.status(400).json({ error: 'userId and transcript are required' });
  }

  try {
    const { data, error } = await supabase.from('sessions').insert([
      { user_id: userId, topic, transcript, duration_seconds: durationSeconds, scores },
    ]).select().single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error('Save session error:', err);
    res.status(500).json({ error: 'Could not save session' });
  }
});

// GET /api/sessions/:userId — get sessions for a user
router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  const limit = parseInt(req.query.limit) || 50;

  try {
    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('Get sessions error:', err);
    res.status(500).json({ error: 'Could not load sessions' });
  }
});

module.exports = router;
