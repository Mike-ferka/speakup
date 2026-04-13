import React from 'react';

export default function TranscriptViewer({ transcript, interimTranscript, fillerWords = [] }) {
  const fillerSet = new Set(fillerWords.map(w => w.toLowerCase()));

  function highlightFillers(text) {
    if (!fillerWords.length || !text) return text;
    const words = text.split(/(\s+)/);
    return words.map((word, i) => {
      const clean = word.replace(/[^a-z]/gi, '').toLowerCase();
      if (fillerSet.has(clean)) {
        return (
          <mark key={i} style={{
            background: 'rgba(251,191,36,0.2)',
            color: '#fbbf24',
            borderRadius: '3px',
            padding: '1px 3px',
          }}>
            {word}
          </mark>
        );
      }
      return word;
    });
  }

  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '16px',
      minHeight: '100px',
      maxHeight: '180px',
      overflowY: 'auto',
      fontSize: '14px',
      lineHeight: '1.7',
      color: 'var(--text)',
    }}>
      {transcript || interimTranscript ? (
        <>
          {fillerWords.length > 0 ? highlightFillers(transcript) : transcript}
          {interimTranscript && (
            <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
              {' '}{interimTranscript}
            </span>
          )}
        </>
      ) : (
        <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
          Your words will appear here as you speak...
        </span>
      )}
    </div>
  );
}
