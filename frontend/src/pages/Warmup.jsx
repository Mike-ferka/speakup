import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const TONGUE_TWISTERS = [
  { text: "She sells seashells by the seashore. The shells she sells are surely seashells.", difficulty: "Easy" },
  { text: "Peter Piper picked a peck of pickled peppers. A peck of pickled peppers Peter Piper picked.", difficulty: "Easy" },
  { text: "How much wood would a woodchuck chuck if a woodchuck could chuck wood?", difficulty: "Easy" },
  { text: "Red lorry, yellow lorry. Red lorry, yellow lorry. Red lorry, yellow lorry.", difficulty: "Medium" },
  { text: "Unique New York, unique New York, you know you need unique New York.", difficulty: "Medium" },
  { text: "I saw Susie sitting in a shoeshine shop. Where she sits she shines, and where she shines she sits.", difficulty: "Medium" },
  { text: "The sixth sick sheikh's sixth sheep's sick. Six slippery snails slid slowly seaward.", difficulty: "Hard" },
  { text: "Pad kid poured curd pulled cod. Pad kid poured curd pulled cod. Pad kid poured curd pulled cod.", difficulty: "Hard" },
  { text: "Brisk brave brigadiers brandished broad bright blades, blunderbusses, and bludgeons.", difficulty: "Hard" },
];

const MICRO_TOPICS = [
  "Describe your morning routine as if it were an epic adventure",
  "Convince me that your favourite food deserves to be a national holiday",
  "Explain what you do for a living to a five-year-old",
  "Describe your hometown as if you were a travel guide",
  "If you could have dinner with anyone in history, who and why?",
  "What superpower would you choose and what would you do with it?",
  "Pitch a ridiculous but entertaining app idea",
  "What's the most important thing you learned in school?",
  "Defend the most boring object on your desk",
  "Describe what you can see right now as if it's a painting in a museum",
];

const POSTURE_TIPS = [
  { icon: "🦴", title: "Stand tall", tip: "Feet shoulder-width apart, weight evenly distributed. Imagine a string pulling the top of your head toward the ceiling." },
  { icon: "👁️", title: "Soft eye contact", tip: "Look at one person for 3–5 seconds before moving on. It conveys confidence without being unsettling." },
  { icon: "🤲", title: "Open hands", tip: "Keep your hands visible and uncrossed. Open gestures signal trustworthiness and openness." },
  { icon: "😤", title: "Breathe from your belly", tip: "Shallow chest breathing makes your voice thin. Breathe deep into your diaphragm before you start." },
  { icon: "⏸️", title: "Embrace the pause", tip: "Silence feels longer to you than to your audience. A 2-second pause feels powerful, not awkward." },
  { icon: "🎵", title: "Vary your pitch", tip: "A monotone voice loses listeners. Rise in pitch for excitement, lower for emphasis and gravity." },
];

export default function Warmup() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('twisters');
  const [currentTwister, setCurrentTwister] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [microTopic, setMicroTopic] = useState(MICRO_TOPICS[0]);
  const [microTimerActive, setMicroTimerActive] = useState(false);
  const [microTimeLeft, setMicroTimeLeft] = useState(60);
  const timerRef = useRef(null);

  function nextTwister() {
    setCurrentTwister(i => (i + 1) % TONGUE_TWISTERS.length);
    resetTwisterTimer();
  }

  function startTwisterTimer() {
    setTimeLeft(30);
    setTimerActive(true);
  }

  function resetTwisterTimer() {
    clearInterval(timerRef.current);
    setTimerActive(false);
    setTimeLeft(30);
  }

  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            setTimerActive(false);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [timerActive]);

  function startMicroTopic() {
    setMicroTopic(MICRO_TOPICS[Math.floor(Math.random() * MICRO_TOPICS.length)]);
    setMicroTimeLeft(60);
    setMicroTimerActive(true);
  }

  useEffect(() => {
    if (microTimerActive) {
      const interval = setInterval(() => {
        setMicroTimeLeft(t => {
          if (t <= 1) { clearInterval(interval); setMicroTimerActive(false); return 0; }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [microTimerActive]);

  const twister = TONGUE_TWISTERS[currentTwister];

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="page">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <Link to="/" className="btn btn-ghost" style={{ padding: '8px 14px', fontSize: '13px' }}>← Home</Link>
        <h2 style={{ fontSize: '22px' }}>🔥 Warm Up</h2>
        <div style={{ width: '80px' }} />
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', overflowX: 'auto' }}>
        {[
          { key: 'twisters', label: '👅 Tongue Twisters' },
          { key: 'micro', label: '⏱️ One Minute' },
          { key: 'tips', label: '💡 Posture Tips' },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: '8px 16px',
              borderRadius: '10px',
              border: '1px solid ' + (tab === t.key ? 'var(--accent)' : 'var(--border)'),
              background: tab === t.key ? 'var(--accent-dim)' : 'transparent',
              color: tab === t.key ? 'var(--accent)' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'twisters' && (
          <motion.div key="twisters" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="card" style={{ textAlign: 'center', padding: '32px 24px', marginBottom: '24px' }}>
              <div style={{ marginBottom: '12px' }}>
                <span className={`tag tag-${twister.difficulty.toLowerCase()}`}>{twister.difficulty}</span>
              </div>
              <p style={{ fontSize: '22px', lineHeight: 1.6, fontWeight: 600, marginBottom: '28px' }}>
                "{twister.text}"
              </p>

              {/* Timer ring */}
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <svg width="100" height="100" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                  <motion.circle
                    cx="50" cy="50" r="44" fill="none"
                    stroke={timeLeft === 0 ? '#34d399' : 'var(--accent)'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 44}
                    strokeDashoffset={(1 - timeLeft / 30) * 2 * Math.PI * 44}
                    style={{ transform: 'rotate(-90deg)', transformOrigin: '50px 50px' }}
                  />
                </svg>
                <div style={{ position: 'absolute', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '24px', color: timeLeft === 0 ? '#34d399' : 'var(--text)' }}>
                  {timeLeft === 0 ? '✓' : timeLeft}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                {!timerActive && timeLeft === 30 && (
                  <button onClick={startTwisterTimer} className="btn btn-primary">▶ Start Timer (30s)</button>
                )}
                {(timerActive || timeLeft < 30) && (
                  <button onClick={resetTwisterTimer} className="btn btn-ghost">↺ Reset</button>
                )}
                <button onClick={nextTwister} className="btn btn-ghost">Next →</button>
              </div>
            </div>
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
              Repeat as fast as you can without making a mistake. Speed up gradually!
            </p>
          </motion.div>
        )}

        {tab === 'micro' && (
          <motion.div key="micro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="card" style={{ textAlign: 'center', padding: '32px 24px', marginBottom: '24px' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>Your topic</p>
              <h3 style={{ fontSize: '22px', lineHeight: 1.4, marginBottom: '28px' }}>
                {microTopic}
              </h3>

              {/* Countdown circle */}
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <svg width="120" height="120" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                  <motion.circle
                    cx="60" cy="60" r="52" fill="none"
                    stroke={microTimeLeft === 0 ? '#34d399' : 'var(--accent)'}
                    strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 52}
                    strokeDashoffset={(1 - microTimeLeft / 60) * 2 * Math.PI * 52}
                    style={{ transform: 'rotate(-90deg)', transformOrigin: '60px 60px', transition: 'stroke-dashoffset 1s linear' }}
                  />
                </svg>
                <div style={{ position: 'absolute', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '28px', color: microTimeLeft === 0 ? '#34d399' : 'var(--text)' }}>
                  {microTimeLeft === 0 ? '🎉' : microTimeLeft}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button onClick={startMicroTopic} className="btn btn-primary" disabled={microTimerActive}>
                  {microTimerActive ? '⏱️ Speaking...' : '🎲 New Topic + Start'}
                </button>
                {microTimeLeft === 0 && (
                  <button onClick={() => navigate('/record')} className="btn btn-ghost">
                    🎤 Full Session
                  </button>
                )}
              </div>
            </div>
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
              Speak continuously for 60 seconds. Don't stop, don't plan — just talk!
            </p>
          </motion.div>
        )}

        {tab === 'tips' && (
          <motion.div key="tips" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
              {POSTURE_TIPS.map((tip, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="card"
                >
                  <div style={{ fontSize: '28px', marginBottom: '10px' }}>{tip.icon}</div>
                  <h4 style={{ marginBottom: '8px' }}>{tip.title}</h4>
                  <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6 }}>{tip.tip}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
