import db from '../config/db.js';

export const getCategories = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM categories ORDER BY name ASC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

export const getArtisans = async (req, res) => {
  try {
    const { category, search, min_rating, location } = req.query;

    let query = `
      SELECT 
        ap.id as profile_id,
        u.id as user_id,
        u.full_name,
        u.email,
        u.phone,
        u.avatar_url,
        ap.tagline,
        ap.bio,
        ap.hourly_rate,
        ap.rating,
        ap.total_reviews,
        ap.verified,
        ap.years_experience,
        ap.location,
        ap.skills,
        ap.jobs_completed,
        c.id as category_id,
        c.name as category_name,
        c.slug as category_slug,
        c.icon as category_icon
      FROM artisan_profiles ap
      JOIN users u ON ap.user_id = u.id
      LEFT JOIN categories c ON ap.category_id = c.id
      WHERE 1=1
    `;

    const params = [];

    if (category) {
      params.push(category);
      query += ` AND (c.slug = $${params.length} OR c.id::text = $${params.length})`;
    }

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (u.full_name ILIKE $${params.length} OR ap.tagline ILIKE $${params.length} OR ap.skills::text ILIKE $${params.length})`;
    }

    if (min_rating) {
      params.push(parseFloat(min_rating));
      query += ` AND ap.rating >= $${params.length}`;
    }

    if (location) {
      params.push(`%${location}%`);
      query += ` AND ap.location ILIKE $${params.length}`;
    }

    query += ` ORDER BY ap.rating DESC, ap.total_reviews DESC`;

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching artisans:', err);
    res.status(500).json({ error: 'Failed to fetch artisans' });
  }
};

export const getArtisanById = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        ap.id as profile_id,
        u.id as user_id,
        u.full_name,
        u.email,
        u.phone,
        u.avatar_url,
        ap.tagline,
        ap.bio,
        ap.hourly_rate,
        ap.rating,
        ap.total_reviews,
        ap.verified,
        ap.years_experience,
        ap.location,
        ap.skills,
        ap.jobs_completed,
        c.id as category_id,
        c.name as category_name,
        c.slug as category_slug
      FROM artisan_profiles ap
      JOIN users u ON ap.user_id = u.id
      LEFT JOIN categories c ON ap.category_id = c.id
      WHERE ap.id = $1 OR u.id = $1
    `;

    const result = await db.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Artisan not found' });
    }

    const artisan = result.rows[0];

    // Fetch reviews for this artisan
    const reviewsRes = await db.query(
      `SELECT r.*, u.full_name as client_name, u.avatar_url as client_avatar
       FROM reviews r
       JOIN users u ON r.client_id = u.id
       WHERE r.artisan_id = $1
       ORDER BY r.created_at DESC`,
      [artisan.profile_id]
    );

    artisan.reviews = reviewsRes.rows;

    res.json(artisan);
  } catch (err) {
    console.error('Error fetching artisan by ID:', err);
    res.status(500).json({ error: 'Failed to fetch artisan details' });
  }
};
