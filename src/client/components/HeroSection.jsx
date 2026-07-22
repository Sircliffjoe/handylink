import React from 'react';
import { useNavigate } from 'react-router-dom';

export const HeroSection = ({ onOpenAuth, onBookClick }) => {
  const navigate = useNavigate();

  return (
    <section className="hero-section">
      <div className="container hero-grid">
        <div className="hero-left">
          <div className="hero-tag">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>Verified artisans on demand</span>
          </div>

          <h1 className="hero-title">
            Connecting <span className="highlight">trusted hands</span> to every home.
          </h1>

          <p className="hero-subtitle">
            Book vetted plumbers, electricians, carpenters, cleaners and more in 60 seconds. Transparent pricing, instant booking, and guaranteed peace of mind.
          </p>

          <div className="hero-ctas">
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/artisans')}
            >
              Find an Artisan →
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => onOpenAuth('register_artisan')}
            >
              Become an Artisan
            </button>
          </div>

          <div style={{ display: 'flex', gap: '2rem', marginTop: '1.5rem', color: '#64748b', fontSize: '0.9rem' }}>
            <div><strong style={{ color: '#0f172a' }}>4.8 ★</strong> Average Rating</div>
            <div><strong style={{ color: '#0f172a' }}>15k+</strong> Jobs Completed</div>
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-card">
            <div style={{ position: 'absolute', top: '12px', right: '16px' }} className="badge badge-verified">
              ✓ Verified Pro
            </div>
            
            <div className="hero-card-header">
              <div className="artisan-avatar-group">
                <img 
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150" 
                  alt="Sandra O." 
                  className="artisan-avatar" 
                />
                <div className="artisan-info">
                  <h4>Sandra O.</h4>
                  <p>Plumber • 4.85 ★ (42 reviews)</p>
                </div>
              </div>
            </div>

            <div className="stats-row">
              <div className="stat-item">
                <div className="val">4.8</div>
                <div className="lbl">Rating</div>
              </div>
              <div className="stat-item">
                <div className="val">24/7</div>
                <div className="lbl">Support</div>
              </div>
              <div className="stat-item">
                <div className="val">98%</div>
                <div className="lbl">On-Time</div>
              </div>
            </div>

            <button 
              className="btn btn-primary" 
              style={{ width: '100%' }}
              onClick={() => onBookClick({ id: 1, name: 'Sandra O.', category: 'Plumbing', hourly_rate: 28 })}
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
