import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { supabase } from './lib/supabaseClient';

import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Record from './pages/Record';
import Results from './pages/Results';
import Progress from './pages/Progress';
import Warmup from './pages/Warmup';

function ProtectedRoute({ user, children }) {
  if (user === undefined) return null; // still loading
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <BrowserRouter>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/login" element={user && user !== undefined ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/signup" element={user && user !== undefined ? <Navigate to="/" replace /> : <Signup />} />
          <Route path="/" element={
            <ProtectedRoute user={user}>
              <Home user={user} />
            </ProtectedRoute>
          } />
          <Route path="/record" element={
            <ProtectedRoute user={user}>
              <Record user={user} />
            </ProtectedRoute>
          } />
          <Route path="/results" element={
            <ProtectedRoute user={user}>
              <Results user={user} />
            </ProtectedRoute>
          } />
          <Route path="/progress" element={
            <ProtectedRoute user={user}>
              <Progress user={user} />
            </ProtectedRoute>
          } />
          <Route path="/warmup" element={
            <ProtectedRoute user={user}>
              <Warmup user={user} />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </BrowserRouter>
  );
}
