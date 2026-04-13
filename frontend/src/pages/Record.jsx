import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Waveform from '../components/Waveform';
import TranscriptViewer from '../components/TranscriptViewer';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
const MAX_DURATION = 180; // 3 minutes

export default function Record({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const topic = location.state?.topic;

  const [phase, setPhase] = useState('idle'); // idle | countdown | recording | analysing
  const [countdown, setCountdown] = useState(3);
  const [elapsed, setElapsed] = useState(0);
  const [stream, setStream] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState('');
  const [slowWarning, setSlowWarning] = useState(false);

  const videoRef = useRef(null);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const cdIntervalRef = useRef(null); // countdown interval
  const elapsedRef = useRef(0);
  const transcriptRef = useRef('');
  const streamRef = useRef(null); // mirrors stream state so handlers always have latest value
  const isRecordingRef = useRef(false); // controls speech recognition auto-restart

  // Redirect if no topic
  useEffect(() => {
    if (!topic) navigate('/');
  }, [topic, navigate]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAll();
    };
  }, []);

  // Sync transcript to ref so handlers always have latest value
  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  function stopAll() {
    isRecordingRef.current = false;
    clearInterval(timerRef.current);
    clearInterval(cdIntervalRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }
  }

  function releaseStream() {
    // Stop all tracks on the current stream so the camera light goes off
    // and the browser allows a fresh getUserMedia call
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setStream(null);
    if (videoRef.current) videoRef.current.srcObject = null;
  }

  async function requestMedia() {
    // Always release any existing stream first to avoid track conflicts
    releaseStream();
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: true,
      });
      streamRef.current = s;
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
      return s;
    } catch (err) {
      setError('Camera/microphone access denied. Please allow access and try again.');
      return null;
    }
  }

  async function handleStart() {
    setError('');
    const s = await requestMedia();
    if (!s) return;

    // Countdown phase
    setPhase('countdown');
    let c = 3;
    setCountdown(c);
    cdIntervalRef.current = setInterval(() => {
      c--;
      setCountdown(c);
      if (c <= 0) {
        clearInterval(cdIntervalRef.current);
        startRecording(s);
      }
    }, 1000);
  }

  function startRecording(s) {
    isRecordingRef.current = true;
    setPhase('recording');
    setElapsed(0);
    elapsedRef.current = 0;
    setTranscript('');
    transcriptRef.current = '';

    // Timer
    timerRef.current = setInterval(() => {
      elapsedRef.current += 1;
      setElapsed(elapsedRef.current);
      if (elapsedRef.current >= MAX_DURATION) {
        handleStopAndAnalyse();
      }
    }, 1000);

    // Speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        let finalText = '';
        let interimText = '';
        // Start from event.resultIndex — NOT 0 — to avoid re-processing
        // results that were already marked final in previous calls.
        // Starting from 0 causes every prior final result to be appended
        // again each time a new result arrives, creating massive duplication.
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalText += event.results[i][0].transcript + ' ';
          } else {
            interimText += event.results[i][0].transcript;
          }
        }
        if (finalText) {
          setTranscript(prev => prev + finalText);
        }
        setInterimTranscript(interimText);
      };

      rec.onerror = (e) => {
        if (e.error !== 'no-speech') {
          console.warn('Speech recognition error:', e.error);
        }
      };

      rec.onend = () => {
        // Only restart if we are still actively recording
        if (isRecordingRef.current) {
          try { rec.start(); } catch {}
        }
      };

      try { rec.start(); } catch {}
      recognitionRef.current = rec;
    }
  }

  async function handleStopAndAnalyse() {
    // Immediately mark as not recording so recognition doesn't restart
    isRecordingRef.current = false;
    clearInterval(timerRef.current);

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }

    const durationSecs = elapsedRef.current;
    const fullTranscript = (transcriptRef.current + ' ' + interimTranscript).trim();
    const wordCount = fullTranscript.split(/\s+/).filter(Boolean).length;

    if (wordCount < 20) {
      setError("Try speaking for a bit longer so I can give you better feedback! Aim for at least a few sentences.");
      releaseStream();
      setPhase('idle');
      return;
    }

    setPhase('analysing');
    setSlowWarning(false);
    // Release camera now — no longer needed during analysis
    releaseStream();

    const warnTimer = setTimeout(() => setSlowWarning(true), 8000);

    try {
      const res = await fetch(`${BACKEND_URL}/api/analyse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: fullTranscript,
          topic: topic?.title,
          durationSeconds: durationSecs,
        }),
      });

      clearTimeout(warnTimer);

      if (res.status === 422) {
        const data = await res.json();
        setError(data.message || "Try speaking for a bit longer!");
        setPhase('idle');
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Analysis failed');
      }

      const analysis = await res.json();

      navigate('/results', {
        state: {
          analysis,
          transcript: fullTranscript,
          topic,
          durationSeconds: durationSecs,
          userId: user.id,
        },
      });
    } catch (err) {
      clearTimeout(warnTimer);
      setError(err.message || 'Your coach is temporarily unavailable. Please try again.');
      setPhase('idle');
    }
  }

  function handleCancel() {
    stopAll();
    releaseStream();
    setPhase('idle');
    setTranscript('');
    setInterimTranscript('');
    setElapsed(0);
    setError('');
  }

  const remaining = MAX_DURATION - elapsed;
  const pct = (elapsed / MAX_DURATION) * 100;

  if (!topic) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        minHeight: '100dvh',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '24px 16px',
        maxWidth: '700px',
        margin: '0 auto',
      }}
    >
      {/* Topic header */}
      <div style={{ width: '100%', marginBottom: '24px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>Speaking about</p>
        <h2 style={{ fontSize: '20px', lineHeight: 1.3 }}>{topic.title}</h2>
      </div>

      {/* Error */}
      {error && (
        <div className="error-banner" style={{ width: '100%', marginBottom: '16px', textAlign: 'center' }}>
          {error}
        </div>
      )}

      {/* Countdown overlay */}
      <AnimatePresence>
        {phase === 'countdown' && (
          <motion.div
            key="countdown"
            initial={{ scale: 2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(10,14,26,0.92)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
            }}
          >
            <div style={{ fontSize: '120px', fontFamily: 'Syne, sans-serif', fontWeight: 800, color: 'var(--accent)', lineHeight: 1 }}>
              {countdown}
            </div>
            <p style={{ color: 'var(--text-muted)', marginTop: '16px', fontSize: '18px' }}>Get ready to speak...</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video preview */}
      <div style={{
        width: '100%',
        maxWidth: '480px',
        aspectRatio: '4/3',
        background: '#000',
        borderRadius: '20px',
        overflow: 'hidden',
        marginBottom: '20px',
        position: 'relative',
        border: phase === 'recording' ? '2px solid var(--accent)' : '2px solid var(--border)',
        boxShadow: phase === 'recording' ? '0 0 0 4px var(--accent-glow)' : 'none',
        transition: 'border-color 0.3s, box-shadow 0.3s',
      }}>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
        />
        {phase === 'idle' && !stream && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '48px' }}>📷</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Camera preview</span>
          </div>
        )}
        {phase === 'recording' && (
          <div style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            background: 'rgba(255,77,109,0.9)',
            borderRadius: '6px',
            padding: '4px 10px',
            fontSize: '12px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', background: '#fff', borderRadius: '50%', animation: 'pulse 1s ease-in-out infinite' }} />
            REC
          </div>
        )}
        {phase === 'recording' && (
          <div style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: 'rgba(10,14,26,0.8)',
            borderRadius: '6px',
            padding: '4px 10px',
            fontSize: '13px',
            fontWeight: 700,
            color: remaining < 30 ? '#f87171' : 'var(--text)',
          }}>
            {formatTime(remaining)}
          </div>
        )}
      </div>

      {/* Progress bar */}
      {phase === 'recording' && (
        <div style={{ width: '100%', maxWidth: '480px', marginBottom: '16px' }}>
          <div style={{ height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
            <motion.div
              animate={{ width: `${pct}%` }}
              style={{ height: '100%', background: remaining < 30 ? '#f87171' : 'var(--accent)', borderRadius: '2px', transition: 'width 1s linear' }}
            />
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px', textAlign: 'right' }}>
            {formatTime(elapsed)} / {formatTime(MAX_DURATION)}
          </p>
        </div>
      )}

      {/* Waveform */}
      {(phase === 'recording') && (
        <div style={{ width: '100%', maxWidth: '480px', marginBottom: '16px' }}>
          <Waveform stream={stream} isRecording={phase === 'recording'} />
        </div>
      )}

      {/* Transcript */}
      {(phase === 'recording') && (
        <div style={{ width: '100%', maxWidth: '480px', marginBottom: '20px' }}>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Live Transcript</p>
          <TranscriptViewer transcript={transcript} interimTranscript={interimTranscript} />
        </div>
      )}

      {/* Analysing state */}
      {phase === 'analysing' && (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <div className="spinner" style={{ margin: '0 auto 20px' }} />
          <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>Analysing your speech...</h3>
          {slowWarning ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              ☕ Warming up your coach — this can take 20–30 seconds on first load. Hang tight!
            </p>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Your personalised coaching is on its way</p>
          )}
        </div>
      )}

      {/* Buttons */}
      {phase === 'idle' && (
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button onClick={() => navigate('/')} className="btn btn-ghost">← Back</button>
          <button onClick={handleStart} className="btn btn-primary" style={{ fontSize: '16px', padding: '14px 32px' }}>
            🎤 Start
          </button>
        </div>
      )}

      {phase === 'recording' && (
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button onClick={handleCancel} className="btn btn-ghost">Cancel</button>
          <button onClick={handleStopAndAnalyse} className="btn btn-primary" style={{ fontSize: '15px', padding: '14px 28px' }}>
            ⏹ Stop & Analyse
          </button>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </motion.div>
  );
}

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}
