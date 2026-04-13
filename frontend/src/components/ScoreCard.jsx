import React from 'react';
import { motion } from 'framer-motion';

const scoreColor = (score) => {
  if (score >= 8) return '#34d399';
  if (score >= 6) return '#00E5CC';
  if (score >= 4) return '#fbbf24';
  return '#f87171';
};

export default function ScoreCard({ label, score, feedback, icon }) {
  const color = scoreColor(score);
  const pct = (score / 10) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
      style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>{icon}</span>
          <span style={{ fontWeight: 700, fontSize: '15px' }}>{label}</span>
        </div>
        <span style={{ fontSize: '22px', fontWeight: 800, color, fontFamily: 'Syne, sans-serif' }}>
          {score}<span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 400 }}>/10</span>
        </span>
      </div>

      <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
          style={{ height: '100%', background: color, borderRadius: '3px' }}
        />
      </div>

      <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.6' }}>{feedback}</p>
    </motion.div>
  );
}
