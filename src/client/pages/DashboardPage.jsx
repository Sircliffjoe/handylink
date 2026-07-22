import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Chat modal state
  const [activeChatJobId, setActiveChatJobId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  // Review modal state
  const [reviewBooking, setReviewBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const loadBookings = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/bookings');
      setBookings(data);
    } catch (err) {
      console.error('Error loading bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadBookings();
    }
  }, [user]);

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await apiFetch(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      loadBookings();
    } catch (err) {
      alert(err.message || 'Status update failed');
    }
  };

  const openChat = async (jobId) => {
    setActiveChatJobId(jobId);
    try {
      const data = await apiFetch(`/messages/${jobId}`);
      setMessages(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChatJobId) return;

    // Find recipient user ID
    const currentBooking = bookings.find(b => b.job_id === activeChatJobId);
    if (!currentBooking) return;

    const receiverId = user.role === 'artisan' ? currentBooking.client_id : currentBooking.artisan_id;

    try {
      const msg = await apiFetch('/messages', {
        method: 'POST',
        body: JSON.stringify({
          job_id: activeChatJobId,
          receiver_id: receiverId,
          content: newMessage,
        }),
      });
      setMessages(prev => [...prev, msg]);
      setNewMessage('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewBooking) return;

    try {
      await apiFetch('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          booking_id: reviewBooking.id,
          artisan_id: reviewBooking.artisan_id,
          rating,
          comment,
        }),
      });
      alert('Thank you! Your review has been submitted.');
      setReviewBooking(null);
      loadBookings();
    } catch (err) {
      alert(err.message || 'Failed to submit review');
    }
  };

  if (!user) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h2>Please Sign In to Access Your Dashboard</h2>
      </div>
    );
  }

  return (
    <div style={{ padding: '3rem 0 5rem', background: '#f8fafc', minHeight: '85vh' }}>
      <div className="container">
        {/* Header */}
        <div style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '2rem',
          border: '1px solid #e2e8f0',
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <span className="badge badge-category" style={{ marginBottom: '0.5rem', textTransform: 'capitalize' }}>
              {user.role} Portal
            </span>
            <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>Welcome, {user.full_name}</h1>
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>{user.email} • {user.phone || 'No phone registered'}</p>
          </div>
        </div>

        {/* Bookings List */}
        <div style={{ background: '#ffffff', borderRadius: '20px', padding: '2rem', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.5rem' }}>
            {user.role === 'artisan' ? 'Incoming Job Requests & Bookings' : 'My Service Bookings'}
          </h3>

          {loading ? (
            <p style={{ color: '#64748b' }}>Loading bookings...</p>
          ) : bookings.length === 0 ? (
            <p style={{ color: '#64748b' }}>No bookings found.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {bookings.map(b => (
                <div key={b.id} style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: '700' }}>{b.job_title}</h4>
                      <span className={`badge ${b.status === 'accepted' || b.status === 'completed' ? 'badge-verified' : 'badge-category'}`}>
                        {b.status.toUpperCase()}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '0.5rem' }}>
                      {user.role === 'artisan' ? (
                        <span>Client: <strong>{b.client_name}</strong> ({b.client_email})</span>
                      ) : (
                        <span>Artisan: <strong>{b.artisan_name}</strong> ({b.category_name})</span>
                      )}
                    </p>

                    <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                      📅 Scheduled: {new Date(b.scheduled_date).toLocaleString()} • 📍 {b.job_address}
                    </p>
                    {b.notes && <p style={{ fontSize: '0.85rem', color: '#64748b', fontStyle: 'italic', marginTop: '0.25rem' }}>"{b.notes}"</p>}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <strong style={{ fontSize: '1.2rem', color: '#2563eb', marginRight: '1rem' }}>${b.total_price}</strong>
                    
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => openChat(b.job_id)}
                    >
                      💬 Chat
                    </button>

                    {user.role === 'artisan' && b.status === 'pending' && (
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => handleUpdateStatus(b.id, 'accepted')}
                      >
                        Accept Request
                      </button>
                    )}

                    {user.role === 'artisan' && b.status === 'accepted' && (
                      <button 
                        className="btn btn-primary btn-sm"
                        style={{ background: '#10b981' }}
                        onClick={() => handleUpdateStatus(b.id, 'completed')}
                      >
                        Mark Completed
                      </button>
                    )}

                    {user.role === 'client' && b.status === 'completed' && (
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => setReviewBooking(b)}
                      >
                        Leave Review ★
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Direct Chat Modal */}
      {activeChatJobId && (
        <div className="modal-overlay" onClick={() => setActiveChatJobId(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <button className="modal-close" onClick={() => setActiveChatJobId(null)}>✕</button>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1rem' }}>Direct Chat</h3>

            <div style={{ height: '300px', overflowY: 'auto', background: '#f8fafc', padding: '1rem', borderRadius: '12px', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {messages.length === 0 ? (
                <p style={{ color: '#94a3b8', textAlign: 'center', marginTop: '2rem' }}>No messages yet. Send a message below.</p>
              ) : (
                messages.map(m => {
                  const isMe = m.sender_id === user.id;
                  return (
                    <div key={m.id} style={{
                      alignSelf: isMe ? 'flex-end' : 'flex-start',
                      background: isMe ? '#2563eb' : '#ffffff',
                      color: isMe ? '#ffffff' : '#0f172a',
                      padding: '0.65rem 1rem',
                      borderRadius: '14px',
                      maxWidth: '75%',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      fontSize: '0.9rem'
                    }}>
                      <div style={{ fontSize: '0.75rem', opacity: 0.8, marginBottom: '0.2rem' }}>{m.sender_name}</div>
                      <div>{m.content}</div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Type your message..." 
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">Send</button>
            </form>
          </div>
        </div>
      )}

      {/* Review Submission Modal */}
      {reviewBooking && (
        <div className="modal-overlay" onClick={() => setReviewBooking(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setReviewBooking(null)}>✕</button>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1rem' }}>Rate & Review Pro</h3>

            <form onSubmit={handleSubmitReview}>
              <div className="form-group">
                <label>Rating (1 to 5 Stars)</label>
                <select 
                  className="form-control" 
                  value={rating} 
                  onChange={e => setRating(parseInt(e.target.value, 10))}
                >
                  <option value={5}>5 Stars - Excellent</option>
                  <option value={4}>4 Stars - Very Good</option>
                  <option value={3}>3 Stars - Average</option>
                  <option value={2}>2 Stars - Below Average</option>
                  <option value={1}>1 Star - Poor</option>
                </select>
              </div>

              <div className="form-group">
                <label>Your Feedback / Comment</label>
                <textarea 
                  className="form-control" 
                  rows="3" 
                  placeholder="Share details about the work quality, punctuality, and professionalism..."
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Submit Review
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
