import React from 'react';
import { motion } from 'framer-motion';

const categoryEmoji = {
  storytelling: '📖',
  opinions: '💬',
  explaining: '🧠',
  personal: '🌟',
  persuasion: '🎯',
};

export default function TopicCard({ topic, onSelect, selected }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(topic)}
      style={{
        background: selected ? 'rgba(0,229,204,0.08)' : 'var(--bg-card)',
        border: `1px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
        borderRadius: '16px',
        padding: '20px',
        cursor: 'pointer',
        transition: 'background 0.2s, border-color 0.2s',
        boxShadow: selected ? '0 0 0 1px var(--accent), 0 8px 32px var(--accent-glow)' : 'none',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <span style={{ fontSize: '24px' }}>{categoryEmoji[topic.category] || '💡'}</span>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <span className={`tag tag-${topic.difficulty?.toLowerCase()}`}>{topic.difficulty}</span>
          <span className={`tag tag-${topic.category?.toLowerCase()}`}>{topic.category}</span>
        </div>
      </div>

      <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', lineHeight: '1.3' }}>
        {topic.title}
      </h3>

      <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
        {topic.description}
      </p>

      {selected && (
        <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent)', fontSize: '13px', fontWeight: 600 }}>
          <span>✓</span> Selected
        </div>
      )}
    </motion.div>
  );
}
