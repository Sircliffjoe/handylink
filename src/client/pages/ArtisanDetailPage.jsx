import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';

export const ArtisanDetailPage = ({ onBookClick }) => {
  const { id } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    apiFetch(`/artisans/${id}`)
      .then(data => setArtisan(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '6rem 0', color: '#64748b' }}>
        Loading artisan profile...
      </div>
    );
  }

  if (!artisan) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h2>Artisan not found</h2>
        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/artisans')}>
          Back to Directory
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '3rem 0 5rem', background: '#f8fafc', minHeight: '80vh' }}>
      <div className="container">
        {/* Top Profile Header */}
        <div style={{
          background: '#ffffff',
          borderRadius: '24px',
          padding: '2.5rem',
          border: '1px solid #e2e8f0',
          boxShadow: 'var(--shadow-md)',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              <img 
                src={artisan.avatar_url || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'} 
                alt={artisan.full_name} 
                style={{ width: '96px', height: '96px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #2563eb' }}
              />
              <div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>{artisan.full_name}</h1>
                  {artisan.verified && <span className="badge badge-verified">✓ Verified Pro</span>}
                </div>
                <p style={{ color: '#2563eb', fontWeight: '600', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                  {artisan.category_name} Specialist
                </p>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                  📍 {artisan.location} • 💼 {artisan.years_experience} years experience • 🛠️ {artisan.jobs_completed} jobs completed
                </p>
              </div>
            </div>

            <div style={{ textAlign: 'right', background: '#f8fafc', padding: '1.5rem 2rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a' }}>${artisan.hourly_rate}</div>
              <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem' }}>Hourly Rate</div>
              <button 
                className="btn btn-primary"
                onClick={() => onBookClick(artisan)}
              >
                Book {artisan.full_name.split(' ')[0]} Now
              </button>
            </div>
          </div>
        </div>

        {/* Bio & Skills */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          <div>
            <div style={{ background: '#ffffff', borderRadius: '16px', padding: '2rem', border: '1px solid #e2e8f0', marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>About Me</h3>
              <p style={{ color: '#475569', lineHeight: '1.7', fontSize: '1rem' }}>
                {artisan.bio || 'Professional artisan dedicated to high-quality craftsmanship, timely delivery, and customer satisfaction.'}
              </p>

              <h4 style={{ fontSize: '1rem', fontWeight: '700', marginTop: '1.5rem', marginBottom: '0.75rem' }}>Skills & Expertise</h4>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {artisan.skills && artisan.skills.map((skill, i) => (
                  <span key={i} style={{ background: '#eff6ff', color: '#2563eb', padding: '0.35rem 0.85rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Customer Reviews Section */}
            <div style={{ background: '#ffffff', borderRadius: '16px', padding: '2rem', border: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem' }}>
                Customer Reviews ({artisan.reviews?.length || 0})
              </h3>

              {!artisan.reviews || artisan.reviews.length === 0 ? (
                <p style={{ color: '#64748b' }}>No customer reviews yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {artisan.reviews.map(review => (
                    <div key={review.id} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                          <img src={review.client_avatar} alt={review.client_name} style={{ width: '36px', height: '36px', borderRadius: '50%' }} />
                          <strong style={{ fontSize: '0.95rem' }}>{review.client_name}</strong>
                        </div>
                        <div style={{ color: '#f59e0b', fontSize: '0.9rem' }}>
                          {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                        </div>
                      </div>
                      <p style={{ color: '#475569', fontSize: '0.9rem', fontStyle: 'italic' }}>
                        "{review.comment}"
                      </p>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem', display: 'block' }}>
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Side Info */}
          <div>
            <div style={{ background: '#ffffff', borderRadius: '16px', padding: '1.75rem', border: '1px solid #e2e8f0' }}>
              <h4 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1rem' }}>Safety & Guarantee</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem', color: '#475569' }}>
                <li>✓ Background check verified</li>
                <li>✓ Government ID checked</li>
                <li>✓ 100% Quality work guarantee</li>
                <li>✓ Direct in-app chat enabled</li>
                <li>✓ Escrow payment protection</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
