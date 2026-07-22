import React from 'react';
import { useNavigate } from 'react-router-dom';

export const CallToActionBanner = ({ onOpenAuth }) => {
  const navigate = useNavigate();

  return (
    <section className="section" style={{ padding: '3rem 0 5rem' }}>
      <div className="container">
        <div style={{
          background: 'linear-gradient(135deg, #fed7aa 0%, #dbeafe 50%, #dcfce7 100%)',
          borderRadius: '24px',
          padding: '4rem 2rem',
          textAlign: 'center',
          border: '1px solid rgba(255,255,255,0.8)',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1rem', color: '#0f172a' }}>
            Your next fix is one tap away.
          </h2>
          <p style={{ color: '#475569', fontSize: '1.1rem', marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem' }}>
            Join thousands of homeowners and verified artisans using HandyLink every day.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/artisans')}
            >
              Find an Artisan →
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => onOpenAuth('register')}
            >
              Sign up
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
