import React, { useState } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const BookArtisanModal = ({ isOpen, onClose, artisan, onBookingSuccess }) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !artisan) return null;

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in to book an artisan.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          artisan_id: artisan.profile_id || artisan.id,
          title: title || `Service Request for ${artisan.full_name || artisan.name}`,
          scheduled_date: scheduledDate || new Date(Date.now() + 86400000).toISOString(),
          address: address || 'Default Address',
          total_price: parseFloat(artisan.hourly_rate) || 30.00,
          notes,
        }),
      });

      if (onBookingSuccess) onBookingSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <img 
            src={artisan.avatar_url || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'} 
            alt={artisan.full_name || artisan.name} 
            style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800' }}>Book {artisan.full_name || artisan.name}</h3>
            <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
              {artisan.category_name || artisan.category || 'Handyman Service'} • ${artisan.hourly_rate}/hr
            </p>
          </div>
        </div>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '0.75rem', borderRadius: '8px', fontSize: '0.875rem', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleBook}>
          <div className="form-group">
            <label>Job Title / Summary</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Fix Leaking Kitchen Sink" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Preferred Date & Time</label>
            <input 
              type="datetime-local" 
              className="form-control" 
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Service Address</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. 14 Victoria Island Road, Lagos" 
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Notes / Instructions for Artisan</label>
            <textarea 
              className="form-control" 
              rows="3" 
              placeholder="Describe the issue, tools required, or access instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', color: '#64748b' }}>Estimated Hourly Cost:</span>
            <span style={{ fontSize: '1.25rem', fontWeight: '800', color: '#2563eb' }}>${artisan.hourly_rate}/hr</span>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Confirming Booking...' : 'Confirm & Request Booking'}
          </button>
        </form>
      </div>
    </div>
  );
};
