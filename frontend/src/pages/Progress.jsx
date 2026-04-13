import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabaseClient';
import { ScoreTrendChart, FillerWordsChart } from '../components/ProgressChart';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export default function Progress({ user }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSessions();
  }, []);

  async function fetchSessions() {
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/sessions/${user.id}?limit=50`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSessions(data);
    } catch {
      setError('Could not load your sessions.');
    } finally {
      setLoading(false);
    }
  }

  // Derived stats
  const totalSessions = sessions.length;
  const totalSeconds = sessions.reduce((a, s) => a + (s.duration_seconds || 0), 0);
  const totalMinutes = Math.round(totalSeconds / 60);

  const last14 = [...sessions].reverse().slice(0, 14);
  const trendData = last14.map(s => ({
    date: new Date(s.created_at).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }),
    score: s.scores?.overallScore ?? 0,
  }));

  // Filler word aggregation
  const fillerCounts = {};
  sessions.forEach(s => {
    const words = s.scores?.fillerWords?.words || [];
    const count = s.scores?.fillerWords?.count || 0;
    if (words.length && count > 0) {
      const perWord = Math.round(count / words.length);
      words.forEach(w => {
        fillerCounts[w] = (fillerCounts[w] || 0) + perWord;
      });
    }
  });
  const fillerData = Object.entries(fillerCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({ word, count }));

  // Personal bests
  const best = (key) => {
    const scores = sessions.map(s => s.scores?.[key]?.score).filter(Boolean);
    return scores.length ? Math.max(...scores) : null;
  };

  const bestOverall = sessions.length ? Math.max(...sessions.map(s => s.scores?.overallScore ?? 0)) : null;

  // Streak
  const [streak, setStreak] = useState(0);
  useEffect(() => {
    if (!sessions.length) return;
    let s = 0;
    const today = new Date(); today.setHours(0,0,0,0);
    const days = [...new Set(sessions.map(sess => {
      const d = new Date(sess.created_at); d.setHours(0,0,0,0); return d.getTime();
    }))].sort((a,b) => b-a);
    let check = today.getTime();
    for (const day of days) {
      if (day === check) { s++; check -= 86400000; }
      else break;
    }
    setStreak(s);
  }, [sessions]);

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="page">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <Link to="/" className="btn btn-ghost" style={{ padding: '8px 14px', fontSize: '13px' }}>← Home</Link>
        <h2 style={{ fontSize: '22px' }}>Your Progress</h2>
        <div style={{ width: '80px' }} />
      </div>

      {error && <div className="error-banner" style={{ marginBottom: '16px' }}>{error}</div>}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
          <div className="spinner" />
        </div>
      ) : totalSessions === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 24px' }}>
          <div style={{ fontSize: '56px', marginBottom: '16px' }}>📊</div>
          <h3 style={{ marginBottom: '8px' }}>No sessions yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Complete your first speaking session to see your progress here.</p>
          <Link to="/" className="btn btn-primary">Start speaking now</Link>
        </div>
      ) : (
        <>
          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px', marginBottom: '32px' }}>
            <StatCard label="Total Sessions" value={totalSessions} icon="🎤" />
            <StatCard label="Speaking Time" value={`${totalMinutes}m`} icon="⏱️" />
            <StatCard label="Current Streak" value={`${streak}d`} icon="🔥" />
            <StatCard label="Best Score" value={bestOverall ?? '—'} icon="🏆" accent />
          </div>

          {/* Score trend */}
          {trendData.length > 1 && (
            <div className="card" style={{ marginBottom: '24px' }}>
              <h4 style={{ marginBottom: '20px' }}>📈 Score Trend (last {trendData.length} sessions)</h4>
              <ScoreTrendChart data={trendData} />
            </div>
          )}

          {/* Personal bests per category */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <h4 style={{ marginBottom: '16px' }}>🏅 Personal Bests</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
              {['clarity','structure','confidence','vocabulary'].map(key => {
                const b = best(key);
                return (
                  <div key={key} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--accent)', fontFamily: 'Syne, sans-serif' }}>
                      {b !== null ? `${b}/10` : '—'}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'capitalize', marginTop: '4px' }}>{key}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Filler words */}
          {fillerData.length > 0 && (
            <div className="card" style={{ marginBottom: '24px' }}>
              <h4 style={{ marginBottom: '20px' }}>🗣️ Most Common Filler Words</h4>
              <FillerWordsChart data={fillerData} />
            </div>
          )}

          {/* Recent sessions */}
          <div className="card">
            <h4 style={{ marginBottom: '16px' }}>🕐 Recent Sessions</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {sessions.slice(0, 10).map(s => (
                <div key={s.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  borderRadius: '10px',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: 600, marginBottom: '2px' }}>
                      {s.topic || 'Open topic'}
                    </p>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {new Date(s.created_at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                      {s.duration_seconds && ` · ${Math.round(s.duration_seconds / 60)}m`}
                    </p>
                  </div>
                  <div style={{
                    fontSize: '22px',
                    fontWeight: 800,
                    color: scoreColor(s.scores?.overallScore),
                    fontFamily: 'Syne, sans-serif',
                  }}>
                    {s.scores?.overallScore ?? '—'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}

function StatCard({ label, value, icon, accent }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '20px 12px' }}>
      <div style={{ fontSize: '28px', marginBottom: '8px' }}>{icon}</div>
      <div style={{ fontSize: '28px', fontWeight: 800, fontFamily: 'Syne, sans-serif', color: accent ? 'var(--accent)' : 'var(--text)' }}>
        {value}
      </div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
    </div>
  );
}

function scoreColor(score) {
  if (!score) return 'var(--text-muted)';
  if (score >= 70) return '#34d399';
  if (score >= 50) return '#00E5CC';
  if (score >= 30) return '#fbbf24';
  return '#f87171';
}
