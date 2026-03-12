import express from 'express';
import {
    getStudents,
    deleteStudent,
    getDashboardStats,
    getAllApplications,
    getSettings,
    updateSettings,
    rejectApplication,
    getNotifications,
    createNotification,
    deleteNotification,
    allocateAllRooms
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { warden } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/students', protect, warden, getStudents);
router.delete('/students/:id', protect, warden, deleteStudent);
router.get('/stats', protect, warden, getDashboardStats);
router.get('/applications', protect, warden, getAllApplications);
router.post('/allocate-all', protect, warden, allocateAllRooms);

router.route('/settings')
    .get(protect, warden, getSettings)
    .put(protect, warden, updateSettings);

router.put('/applications/:id/reject', protect, warden, rejectApplication);

router.route('/notifications')
    .get(protect, warden, getNotifications)
    .post(protect, warden, createNotification);

router.delete('/notifications/:id', protect, warden, deleteNotification);

export default router;
