import React from 'react';

export const IncomeCTASection = ({ onOpenAuth }) => {
  return (
    <section className="section" style={{ background: '#f8fafc' }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '3rem', alignItems: 'center' }}>
        <div>
          <div className="section-subtitle">Become a Pro</div>
          <h2 className="section-title" style={{ marginBottom: '1.25rem' }}>
            Turn your skills into steady income.
          </h2>
          <p style={{ color: '#64748b', fontSize: '1.05rem', marginBottom: '2rem' }}>
            Are you a plumber, electrician, carpenter, cleaner or repair technician? Join HandyLink today and connect with thousands of local clients needing your expertise.
          </p>
          <button 
            className="btn btn-primary"
            onClick={() => onOpenAuth('register_artisan')}
          >
            Join as an Artisan →
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', padding: '1.5rem', borderRadius: '16px', textCenter: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#2563eb' }}>0%</div>
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Intro Fees</div>
          </div>
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', padding: '1.5rem', borderRadius: '16px', textCenter: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#2563eb' }}>24/7</div>
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Payouts</div>
          </div>
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', padding: '1.5rem', borderRadius: '16px', textCenter: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#2563eb' }}>15k+</div>
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Jobs Posted</div>
          </div>
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', padding: '1.5rem', borderRadius: '16px', textCenter: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#2563eb' }}>Fast</div>
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Verification</div>
          </div>
        </div>
      </div>
    </section>
  );
};
