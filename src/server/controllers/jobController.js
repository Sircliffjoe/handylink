import db from '../config/db.js';

export const createJob = async (req, res) => {
  try {
    const { category_id, title, description, budget, address } = req.body;
    const client_id = req.user.id;

    if (!title || !description || !address) {
      return res.status(400).json({ error: 'Title, description, and address are required' });
    }

    const result = await db.query(
      `INSERT INTO jobs (client_id, category_id, title, description, budget, address, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'open')
       RETURNING *`,
      [client_id, category_id || null, title, description, budget || null, address]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating job:', err);
    res.status(500).json({ error: 'Failed to create job' });
  }
};

export const getJobs = async (req, res) => {
  try {
    const { status, user_id } = req.query;
    let query = `
      SELECT 
        j.*,
        c.name as category_name,
        u.full_name as client_name,
        u.email as client_email,
        u.avatar_url as client_avatar
      FROM jobs j
      LEFT JOIN categories c ON j.category_id = c.id
      JOIN users u ON j.client_id = u.id
      WHERE 1=1
    `;

    const params = [];

    if (user_id) {
      params.push(user_id);
      query += ` AND j.client_id = $${params.length}`;
    }

    if (status) {
      params.push(status);
      query += ` AND j.status = $${params.length}`;
    }

    query += ` ORDER BY j.created_at DESC`;

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching jobs:', err);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
};

export const createBooking = async (req, res) => {
  try {
    const { artisan_id, job_id, title, category_id, scheduled_date, total_price, address, notes } = req.body;
    const client_id = req.user.id;

    if (!artisan_id || !scheduled_date) {
      return res.status(400).json({ error: 'Artisan ID and scheduled date are required' });
    }

    let targetJobId = job_id;

    // If no existing job_id is passed, create a job record automatically for this booking
    if (!targetJobId) {
      const artRes = await db.query('SELECT user_id, category_id FROM artisan_profiles WHERE id = $1', [artisan_id]);
      const artCategory = category_id || artRes.rows[0]?.category_id || 1;

      const newJob = await db.query(
        `INSERT INTO jobs (client_id, category_id, title, description, budget, address, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'assigned')
         RETURNING id`,
        [
          client_id,
          artCategory,
          title || 'Direct Booking Request',
          notes || 'Direct booking through HandyLink artisan profile',
          total_price || 30.00,
          address || 'Client Address Provided'
        ]
      );
      targetJobId = newJob.rows[0].id;
    }

    const bookingRes = await db.query(
      `INSERT INTO bookings (job_id, client_id, artisan_id, scheduled_date, total_price, notes, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')
       RETURNING *`,
      [targetJobId, client_id, artisan_id, scheduled_date, total_price || 30.00, notes || '']
    );

    // Send automated welcome message in chat
    const artUserRes = await db.query('SELECT user_id FROM artisan_profiles WHERE id = $1', [artisan_id]);
    const artisanUserId = artUserRes.rows[0]?.user_id;

    if (artisanUserId) {
      await db.query(
        `INSERT INTO messages (job_id, sender_id, receiver_id, content)
         VALUES ($1, $2, $3, $4)`,
        [
          targetJobId,
          client_id,
          artisanUserId,
          `Hi! I have booked your service for ${new Date(scheduled_date).toLocaleString()}. Notes: ${notes || 'Looking forward to working with you.'}`
        ]
      );
    }

    res.status(201).json(bookingRes.rows[0]);
  } catch (err) {
    console.error('Error creating booking:', err);
    res.status(500).json({ error: 'Failed to create booking' });
  }
};

export const getBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let query = `
      SELECT 
        b.*,
        j.title as job_title,
        j.description as job_description,
        j.address as job_address,
        c_user.full_name as client_name,
        c_user.email as client_email,
        c_user.phone as client_phone,
        c_user.avatar_url as client_avatar,
        a_user.full_name as artisan_name,
        a_user.avatar_url as artisan_avatar,
        ap.tagline as artisan_tagline,
        ap.hourly_rate as artisan_rate,
        cat.name as category_name
      FROM bookings b
      JOIN jobs j ON b.job_id = j.id
      JOIN users c_user ON b.client_id = c_user.id
      JOIN artisan_profiles ap ON b.artisan_id = ap.id
      JOIN users a_user ON ap.user_id = a_user.id
      LEFT JOIN categories cat ON j.category_id = cat.id
      WHERE 1=1
    `;

    if (userRole === 'artisan') {
      query += ` AND ap.user_id = $1`;
    } else {
      query += ` AND b.client_id = $1`;
    }

    query += ` ORDER BY b.created_at DESC`;

    const result = await db.query(query, [userId]);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching bookings:', err);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid booking status' });
    }

    const result = await db.query(
      `UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // If booking is completed, update artisan's completed jobs counter
    if (status === 'completed') {
      const booking = result.rows[0];
      await db.query(
        `UPDATE artisan_profiles SET jobs_completed = jobs_completed + 1 WHERE id = $1`,
        [booking.artisan_id]
      );
      await db.query(
        `UPDATE jobs SET status = 'completed' WHERE id = $1`,
        [booking.job_id]
      );
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating booking status:', err);
    res.status(500).json({ error: 'Failed to update booking status' });
  }
};
