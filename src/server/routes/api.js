import express from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { getCategories, getArtisans, getArtisanById } from '../controllers/artisanController.js';
import { createJob, getJobs, createBooking, getBookings, updateBookingStatus } from '../controllers/jobController.js';
import { getMessages, sendMessage } from '../controllers/messageController.js';
import { getReviews, createReview } from '../controllers/reviewController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Public Routes
router.post('/auth/register', register);
router.post('/auth/login', login);

router.get('/categories', getCategories);
router.get('/artisans', getArtisans);
router.get('/artisans/:id', getArtisanById);
router.get('/reviews', getReviews);

// Protected Routes
router.get('/auth/me', authenticateToken, getMe);

router.post('/jobs', authenticateToken, createJob);
router.get('/jobs', authenticateToken, getJobs);

router.post('/bookings', authenticateToken, createBooking);
router.get('/bookings', authenticateToken, getBookings);
router.patch('/bookings/:id/status', authenticateToken, updateBookingStatus);

router.get('/messages/:jobId', authenticateToken, getMessages);
router.post('/messages', authenticateToken, sendMessage);

router.post('/reviews', authenticateToken, createReview);

export default router;
