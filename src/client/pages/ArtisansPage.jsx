import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';

export const ArtisansPage = ({ onBookClick }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [artisans, setArtisans] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';

  const navigate = useNavigate();

  useEffect(() => {
    apiFetch('/categories')
      .then(data => setCategories(data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    setLoading(true);
    let queryStr = '/artisans?';
    if (selectedCategory) queryStr += `category=${encodeURIComponent(selectedCategory)}&`;
    if (search) queryStr += `search=${encodeURIComponent(search)}&`;

    apiFetch(queryStr)
      .then(data => setArtisans(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedCategory, search]);

  const handleCategoryChange = (slug) => {
    if (slug) {
      setSearchParams({ category: slug, ...(search ? { search } : {}) });
    } else {
      setSearchParams(search ? { search } : {});
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    if (val) {
      setSearchParams({ ...(selectedCategory ? { category: selectedCategory } : {}), search: val });
    } else {
      setSearchParams(selectedCategory ? { category: selectedCategory } : {});
    }
  };

  return (
    <div style={{ padding: '3rem 0 5rem', background: '#f8fafc', minHeight: '80vh' }}>
      <div className="container">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.25rem', fontWeight: '800', marginBottom: '0.5rem' }}>
            Find Verified Artisans
          </h1>
          <p style={{ color: '#64748b' }}>
            Browse certified plumbers, electricians, carpenters, painters and home specialists near you.
          </p>
        </div>

        {/* Filter Controls */}
        <div style={{
          background: '#ffffff',
          padding: '1.25rem',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          marginBottom: '2.5rem',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ flex: '1', minWidth: '220px' }}>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search by name, skill, or keyword..."
              value={search}
              onChange={handleSearchChange}
            />
          </div>

          <div style={{ minWidth: '180px' }}>
            <select 
              className="form-control" 
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(c => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Artisans Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: '#64748b' }}>
            Loading verified artisans...
          </div>
        ) : artisans.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>No artisans found</h3>
            <p style={{ color: '#64748b' }}>Try adjusting your search criteria or category filter.</p>
          </div>
        ) : (
          <div className="features-grid">
            {artisans.map(artisan => (
              <div key={artisan.profile_id} className="feature-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <img 
                        src={artisan.avatar_url || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'} 
                        alt={artisan.full_name} 
                        style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{artisan.full_name}</h3>
                        <span className="badge badge-category" style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                          {artisan.category_name || 'Artisan'}
                        </span>
                      </div>
                    </div>
                    {artisan.verified && (
                      <span className="badge badge-verified">✓ Verified</span>
                    )}
                  </div>

                  <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '1rem', fontStyle: 'italic' }}>
                    "{artisan.tagline}"
                  </p>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                    {artisan.skills && artisan.skills.map((skill, idx) => (
                      <span key={idx} style={{ background: '#f1f5f9', color: '#475569', padding: '0.2rem 0.5rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 500 }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                      <strong style={{ fontSize: '1.15rem', color: '#0f172a' }}>${artisan.hourly_rate}</strong>
                      <span style={{ fontSize: '0.8rem', color: '#64748b' }}> / hr</span>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#0f172a', fontWeight: '600' }}>
                      ★ {artisan.rating} <span style={{ color: '#64748b', fontWeight: '400' }}>({artisan.total_reviews})</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => navigate(`/artisans/${artisan.profile_id}`)}
                    >
                      Profile
                    </button>
                    <button 
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => onBookClick(artisan)}
                    >
                      Book Pro
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
