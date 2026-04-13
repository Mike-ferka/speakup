import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ScoreCard from '../components/ScoreCard';
import TranscriptViewer from '../components/TranscriptViewer';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const scoreIcons = {
  clarity: '🔍',
  structure: '🏗️',
  confidence: '💪',
  vocabulary: '📚',
};

export default function Results({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { analysis, transcript, topic, durationSeconds, userId } = location.state || {};

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const circleRef = useRef(null);

  useEffect(() => {
    if (!analysis) navigate('/');
  }, [analysis, navigate]);

  if (!analysis) return null;

  const score = analysis.overallScore ?? 0;
  const circumference = 2 * Math.PI * 54;
  const strokeDash = ((100 - score) / 100) * circumference;
  const scoreColor = score >= 70 ? '#34d399' : score >= 50 ? '#00E5CC' : score >= 30 ? '#fbbf24' : '#f87171';

  async function handleSave() {
    setSaving(true);
    setSaveError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userId || user.id,
          topic: topic?.title,
          transcript,
          durationSeconds,
          scores: analysis,
        }),
      });
      if (!res.ok) throw new Error('Save failed');
      setSaved(true);
    } catch (err) {
      setSaveError('Could not save session. Your feedback is still visible.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="page"
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <Link to="/" className="btn btn-ghost" style={{ padding: '8px 14px', fontSize: '13px' }}>← Home</Link>
        <h2 style={{ fontSize: '20px' }}>Your Feedback</h2>
        <div style={{ width: '80px' }} />
      </div>

      {/* Topic */}
      {topic && (
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', marginBottom: '24px' }}>
          Topic: <strong style={{ color: 'var(--text)' }}>{topic.title}</strong>
          {durationSeconds && <span> · {formatDuration(durationSeconds)}</span>}
        </p>
      )}

      {/* Overall score circle */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '40px' }}>
        <svg width="140" height="140" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r="54" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
          <motion.circle
            cx="70"
            cy="70"
            r="54"
            fill="none"
            stroke={scoreColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: strokeDash }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{ transform: 'rotate(-90deg)', transformOrigin: '70px 70px' }}
          />
          <text x="70" y="70" textAnchor="middle" dominantBaseline="central" fill={scoreColor} fontSize="30" fontWeight="800" fontFamily="Syne, sans-serif">
            {score}
          </text>
          <text x="70" y="94" textAnchor="middle" fill="#8892a4" fontSize="11" fontFamily="DM Sans, sans-serif">
            out of 100
          </text>
        </svg>
        <h3 style={{ fontSize: '22px', marginTop: '16px', textAlign: 'center' }}>{getScoreLabel(score)}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px', textAlign: 'center', maxWidth: '400px', marginTop: '8px' }}>
          {analysis.encouragement}
        </p>
      </div>

      {/* Score cards grid */}
      <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', marginBottom: '32px' }}>
        {['clarity', 'structure', 'confidence', 'vocabulary'].map(key => (
          analysis[key] && (
            <ScoreCard
              key={key}
              label={key.charAt(0).toUpperCase() + key.slice(1)}
              score={analysis[key].score}
              feedback={analysis[key].feedback}
              icon={scoreIcons[key]}
            />
          )
        ))}
      </div>

      {/* Filler words + Pace */}
      <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', marginBottom: '32px' }}>
        {analysis.fillerWords && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontWeight: 700 }}>🗣️ Filler Words</span>
              <span style={{ color: analysis.fillerWords.count > 10 ? '#f87171' : analysis.fillerWords.count > 5 ? '#fbbf24' : '#34d399', fontWeight: 800, fontSize: '22px' }}>
                {analysis.fillerWords.count}
              </span>
            </div>
            {analysis.fillerWords.words?.length > 0 && (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                {analysis.fillerWords.words.map(w => (
                  <span key={w} style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24', borderRadius: '6px', padding: '3px 8px', fontSize: '13px', fontWeight: 600 }}>
                    {w}
                  </span>
                ))}
              </div>
            )}
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6 }}>{analysis.fillerWords.feedback}</p>
          </div>
        )}

        {analysis.pace && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontWeight: 700 }}>⚡ Pace</span>
              <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '22px' }}>
                {analysis.pace.wordsPerMinute}<span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 400 }}> wpm</span>
              </span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6 }}>{analysis.pace.feedback}</p>
          </div>
        )}
      </div>

      {/* Strengths & Improvements */}
      <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', marginBottom: '32px' }}>
        {analysis.topStrengths?.length > 0 && (
          <div className="card">
            <h4 style={{ marginBottom: '14px', color: '#34d399' }}>✨ Top Strengths</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {analysis.topStrengths.map((s, i) => (
                <li key={i} style={{ display: 'flex', gap: '10px', fontSize: '14px', lineHeight: 1.5 }}>
                  <span style={{ color: '#34d399', flexShrink: 0 }}>✓</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {analysis.topImprovements?.length > 0 && (
          <div className="card">
            <h4 style={{ marginBottom: '14px', color: '#fbbf24' }}>🎯 Areas to Improve</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {analysis.topImprovements.map((s, i) => (
                <li key={i} style={{ display: 'flex', gap: '10px', fontSize: '14px', lineHeight: 1.5 }}>
                  <span style={{ color: '#fbbf24', flexShrink: 0 }}>→</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Practice exercise */}
      {analysis.practiceExercise && (
        <div className="card" style={{ marginBottom: '32px', borderColor: 'var(--accent-glow)', background: 'rgba(0,229,204,0.04)' }}>
          <h4 style={{ marginBottom: '10px', color: 'var(--accent)' }}>🏋️ Practice Exercise for Next Time</h4>
          <p style={{ fontSize: '14px', lineHeight: 1.7, color: 'var(--text)' }}>{analysis.practiceExercise}</p>
        </div>
      )}

      {/* Transcript with filler words highlighted */}
      {transcript && (
        <div style={{ marginBottom: '32px' }}>
          <h4 style={{ marginBottom: '12px' }}>📝 Your Transcript</h4>
          <TranscriptViewer
            transcript={transcript}
            fillerWords={analysis.fillerWords?.words || []}
          />
        </div>
      )}

      {/* Save / Discard */}
      {saveError && <div className="error-banner" style={{ marginBottom: '16px' }}>{saveError}</div>}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '40px' }}>
        <button onClick={() => navigate('/')} className="btn btn-ghost">Discard</button>
        {saved ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399', fontWeight: 600 }}>
            ✓ Session saved
          </div>
        ) : (
          <button onClick={handleSave} disabled={saving} className="btn btn-primary">
            {saving ? 'Saving...' : '💾 Save Session'}
          </button>
        )}
        {saved && (
          <Link to="/progress" className="btn btn-ghost" style={{ fontSize: '14px' }}>
            📈 View Progress
          </Link>
        )}
      </div>
    </motion.div>
  );
}

function getScoreLabel(score) {
  if (score >= 85) return 'Outstanding! 🌟';
  if (score >= 70) return 'Great job! 🎉';
  if (score >= 55) return 'Good progress! 👍';
  if (score >= 40) return 'Keep practising! 💪';
  return 'Just getting started! 🌱';
}

function formatDuration(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  if (m === 0) return `${sec}s`;
  return `${m}m ${sec}s`;
}
