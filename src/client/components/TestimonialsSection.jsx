import React from 'react';

export const TestimonialsSection = () => {
  const reviews = [
    {
      stars: '★★★★★',
      text: 'Sandra fixed our kitchen pipe leak within 45 minutes of booking. Super neat job and very polite!',
      author: 'Grace P.',
      role: 'Homeowner, Victoria Island'
    },
    {
      stars: '★★★★★',
      text: 'As an electrician, HandyLink gave me a steady stream of verified clients. Payment is always instant.',
      author: 'Emmanuel K.',
      role: 'Master Electrician'
    },
    {
      stars: '★★★★★',
      text: 'The upfront pricing and direct chat feature made fixing our AC so stress-free. 10/10 recommend!',
      author: 'Ayomide R.',
      role: 'Property Manager'
    }
  ];

  return (
    <section className="section" style={{ background: '#ffffff' }}>
      <div className="container">
        <div className="section-header">
          <div className="section-subtitle">Testimonials</div>
          <h2 className="section-title">Loved by clients and artisans.</h2>
        </div>

        <div className="features-grid">
          {reviews.map((r, idx) => (
            <div key={idx} className="feature-card">
              <div style={{ color: '#f59e0b', fontSize: '1.1rem', marginBottom: '0.75rem' }}>{r.stars}</div>
              <p style={{ fontStyle: 'italic', marginBottom: '1.25rem' }}>"{r.text}"</p>
              <div>
                <strong style={{ display: 'block', color: '#0f172a', fontSize: '0.95rem' }}>{r.author}</strong>
                <span style={{ fontSize: '0.825rem', color: '#64748b' }}>{r.role}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
