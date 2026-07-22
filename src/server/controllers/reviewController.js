import db from '../config/db.js';

export const getReviews = async (req, res) => {
  try {
    const { artisan_id } = req.query;

    let query = `
      SELECT r.*, 
             u.full_name as client_name, 
             u.avatar_url as client_avatar,
             a_user.full_name as artisan_name
      FROM reviews r
      JOIN users u ON r.client_id = u.id
      JOIN artisan_profiles ap ON r.artisan_id = ap.id
      JOIN users a_user ON ap.user_id = a_user.id
      WHERE 1=1
    `;

    const params = [];

    if (artisan_id) {
      params.push(artisan_id);
      query += ` AND r.artisan_id = $${params.length}`;
    }

    query += ` ORDER BY r.created_at DESC LIMIT 50`;

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching reviews:', err);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
};

export const createReview = async (req, res) => {
  try {
    const { booking_id, artisan_id, rating, comment } = req.body;
    const client_id = req.user.id;

    if (!booking_id || !artisan_id || !rating) {
      return res.status(400).json({ error: 'Booking ID, artisan ID, and rating (1-5) are required' });
    }

    const reviewRes = await db.query(
      `INSERT INTO reviews (booking_id, client_id, artisan_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [booking_id, client_id, artisan_id, rating, comment || '']
    );

    // Recalculate artisan average rating and total reviews count
    const statsRes = await db.query(
      `SELECT AVG(rating) as avg_rating, COUNT(id) as count FROM reviews WHERE artisan_id = $1`,
      [artisan_id]
    );

    const avgRating = parseFloat(statsRes.rows[0].avg_rating).toFixed(2);
    const count = parseInt(statsRes.rows[0].count, 10);

    await db.query(
      `UPDATE artisan_profiles SET rating = $1, total_reviews = $2 WHERE id = $3`,
      [avgRating, count, artisan_id]
    );

    res.status(201).json(reviewRes.rows[0]);
  } catch (err) {
    console.error('Error creating review:', err);
    res.status(500).json({ error: 'Failed to submit review' });
  }
};
