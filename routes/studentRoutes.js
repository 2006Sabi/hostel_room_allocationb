import express from 'express';
import {
    getStudentStatus,
    getStudentRooms,
    applyForRoom,
    cancelApplication,
    getStudentNotifications
} from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/status', protect, getStudentStatus);
router.get('/rooms', protect, getStudentRooms);
router.post('/apply', protect, applyForRoom);
router.delete('/cancel/:id', protect, cancelApplication);
router.get('/notifications', protect, getStudentNotifications);

export default router;
