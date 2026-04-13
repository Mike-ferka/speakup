import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabaseClient';
import TopicCard from '../components/TopicCard';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export default function Home({ user }) {
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [surpriseLoading, setSurpriseLoading] = useState(false);
  const [error, setError] = useState('');
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    fetchTopics();
    fetchStreak();
  }, []);

  async function fetchTopics() {
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/topics/daily`);
      if (!res.ok) throw new Error('Failed to load topics');
      const data = await res.json();
      setTopics(data);
    } catch (err) {
      setError('Could not load today\'s topics. Check your connection.');
    } finally {
      setLoading(false);
    }
  }

  async function fetchStreak() {
    try {
      const { data } = await supabase
        .from('sessions')
        .select('created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(30);

      if (!data || data.length === 0) { setStreak(0); return; }

      let streak = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const sessionDays = [...new Set(data.map(s => {
        const d = new Date(s.created_at);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      }))].sort((a, b) => b - a);

      let check = today.getTime();
      for (const day of sessionDays) {
        if (day === check) {
          streak++;
          check -= 86400000;
        } else if (day === check + 86400000) {
          // yesterday counts for today
          check = day - 86400000;
          streak++;
        } else {
          break;
        }
      }
      setStreak(streak);
    } catch {}
  }

  async function handleSurprise() {
    setSurpriseLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/topics/random`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data) setSelectedTopic(data);
    } catch {
      setError('Could not load a surprise topic.');
    } finally {
      setSurpriseLoading(false);
    }
  }

  function handleStart() {
    if (!selectedTopic) return;
    navigate('/record', { state: { topic: selectedTopic } });
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="page"
    >
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '28px' }}>🎙️</span>
          <h1 style={{ fontSize: '24px', color: 'var(--accent)' }}>SpeakUp</h1>
        </div>
        <nav style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Link to="/progress" className="btn btn-ghost" style={{ padding: '8px 14px', fontSize: '13px' }}>📈 Progress</Link>
          <Link to="/warmup" className="btn btn-ghost" style={{ padding: '8px 14px', fontSize: '13px' }}>🔥 Warm Up</Link>
          <button onClick={handleSignOut} className="btn btn-ghost" style={{ padding: '8px 14px', fontSize: '13px' }}>Sign out</button>
        </nav>
      </header>

      {/* Welcome */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>
          Good {getTimeOfDay()}, {user.email?.split('@')[0]} 👋
        </h2>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ background: 'var(--accent-dim)', border: '1px solid var(--accent-glow)', borderRadius: '12px', padding: '10px 16px', fontSize: '14px', color: 'var(--accent)', fontWeight: 600 }}>
            🔥 {streak}-day streak
          </div>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '10px 16px', fontSize: '14px', color: 'var(--text-muted)' }}>
            Practice makes progress
          </div>
        </div>
      </div>

      {/* Topic selection */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px' }}>Today's Topics</h3>
          <button
            onClick={handleSurprise}
            disabled={surpriseLoading}
            className="btn btn-ghost"
            style={{ fontSize: '13px', padding: '8px 14px' }}
          >
            {surpriseLoading ? '...' : '🎲 Surprise Me'}
          </button>
        </div>

        {error && <div className="error-banner" style={{ marginBottom: '16px' }}>{error}</div>}

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
            <div className="spinner" />
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {topics.map(topic => (
              <TopicCard
                key={topic.id}
                topic={topic}
                onSelect={setSelectedTopic}
                selected={selectedTopic?.id === topic.id}
              />
            ))}
            {selectedTopic && !topics.find(t => t.id === selectedTopic.id) && (
              <TopicCard
                key={selectedTopic.id}
                topic={selectedTopic}
                onSelect={setSelectedTopic}
                selected
              />
            )}
          </div>
        )}
      </div>

      {/* Start button */}
      <motion.div
        initial={false}
        animate={{ opacity: selectedTopic ? 1 : 0.4 }}
        style={{ marginTop: '32px', textAlign: 'center' }}
      >
        <button
          onClick={handleStart}
          disabled={!selectedTopic}
          className="btn btn-primary"
          style={{ fontSize: '17px', padding: '16px 40px', borderRadius: '16px' }}
        >
          🎤 Start Recording
        </button>
        {selectedTopic && (
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '12px' }}>
            Topic: <strong style={{ color: 'var(--text)' }}>{selectedTopic.title}</strong>
          </p>
        )}
      </motion.div>
    </motion.div>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
