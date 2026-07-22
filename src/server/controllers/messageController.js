import db from '../config/db.js';

export const getMessages = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const result = await db.query(
      `SELECT m.*, u.full_name as sender_name, u.avatar_url as sender_avatar
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.job_id = $1
       ORDER BY m.created_at ASC`,
      [jobId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching messages:', err);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { job_id, receiver_id, content } = req.body;
    const sender_id = req.user.id;

    if (!job_id || !receiver_id || !content) {
      return res.status(400).json({ error: 'Job ID, receiver ID, and content are required' });
    }

    const result = await db.query(
      `INSERT INTO messages (job_id, sender_id, receiver_id, content)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [job_id, sender_id, receiver_id, content]
    );

    const message = result.rows[0];
    const userRes = await db.query('SELECT full_name, avatar_url FROM users WHERE id = $1', [sender_id]);
    message.sender_name = userRes.rows[0]?.full_name;
    message.sender_avatar = userRes.rows[0]?.avatar_url;

    res.status(201).json(message);
  } catch (err) {
    console.error('Error sending message:', err);
    res.status(500).json({ error: 'Failed to send message' });
  }
};
