import React from 'react';
import { useNavigate } from 'react-router-dom';

export const ServicesGridSection = () => {
  const navigate = useNavigate();

  const services = [
    { name: 'Plumbing', slug: 'plumbing', icon: '🔧' },
    { name: 'Electrical', slug: 'electrical', icon: '⚡' },
    { name: 'Carpentry', slug: 'carpentry', icon: '🪚' },
    { name: 'Painting', slug: 'painting', icon: '🎨' },
    { name: 'Cleaning', slug: 'cleaning', icon: '✨' },
    { name: 'Gardening', slug: 'gardening', icon: '🌱' },
    { name: 'Appliance Repair', slug: 'appliance-repair', icon: '📺' },
    { name: 'AC Repair', slug: 'ac-repair', icon: '❄️' },
    { name: 'Roofing', slug: 'roofing', icon: '🏠' },
    { name: 'Tiling & Flooring', slug: 'tiling-flooring', icon: '🧱' },
    { name: 'Plastering', slug: 'plastering', icon: '🖌️' },
    { name: 'Welding', slug: 'welding', icon: '🛡️' },
  ];

  return (
    <section className="section" id="services" style={{ background: '#ffffff' }}>
      <div className="container">
        <div className="section-header">
          <div className="section-subtitle">Popular Services</div>
          <h2 className="section-title">Everything your home needs.</h2>
        </div>

        <div className="services-grid">
          {services.map((s, idx) => (
            <div 
              key={idx} 
              className="service-card"
              onClick={() => navigate(`/artisans?category=${s.slug}`)}
            >
              <div className="service-icon" style={{ fontSize: '1.5rem' }}>{s.icon}</div>
              <h4>{s.name}</h4>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
