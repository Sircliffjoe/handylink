import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const AuthModal = ({ isOpen, onClose, initialMode = 'login' }) => {
  const [mode, setMode] = useState(initialMode); // 'login', 'register', 'register_artisan'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [tagline, setTagline] = useState('');
  const [hourlyRate, setHourlyRate] = useState('30');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        const isArtisan = mode === 'register_artisan';
        await register({
          full_name: fullName,
          email,
          password,
          phone,
          role: isArtisan ? 'artisan' : 'client',
          tagline: isArtisan ? tagline : undefined,
          hourly_rate: isArtisan ? parseFloat(hourlyRate) : undefined,
        });
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        <h3 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '0.5rem' }}>
          {mode === 'login' && 'Welcome Back'}
          {mode === 'register' && 'Create Client Account'}
          {mode === 'register_artisan' && 'Join as an Artisan'}
        </h3>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          {mode === 'login' ? 'Sign in to manage your bookings and messages.' : 'Get started with HandyLink home services today.'}
        </p>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '0.75rem', borderRadius: '8px', fontSize: '0.875rem', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode !== 'login' && (
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="e.g. Grace Peterson" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              className="form-control" 
              placeholder="name@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {mode !== 'login' && (
            <div className="form-group">
              <label>Phone Number</label>
              <input 
                type="tel" 
                className="form-control" 
                placeholder="+234 800 000 0000" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          )}

          {mode === 'register_artisan' && (
            <>
              <div className="form-group">
                <label>Professional Tagline / Specialty</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. Master Plumber & Leak Specialist" 
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Hourly Rate ($)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              className="form-control" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: '#64748b' }}>
          {mode === 'login' ? (
            <span>Don't have an account? <button onClick={() => setMode('register')} style={{ color: '#2563eb', fontWeight: '600' }}>Sign up as Client</button> or <button onClick={() => setMode('register_artisan')} style={{ color: '#2563eb', fontWeight: '600' }}>Join as Artisan</button></span>
          ) : (
            <span>Already registered? <button onClick={() => setMode('login')} style={{ color: '#2563eb', fontWeight: '600' }}>Sign In</button></span>
          )}
        </div>
      </div>
    </div>
  );
};
