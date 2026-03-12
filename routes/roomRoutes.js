import express from 'express';
import {
    createRoom,
    getAvailableRooms,
    updateRoom,
    deleteRoom,
} from '../controllers/roomController.js';
import { protect } from '../middleware/authMiddleware.js';
import { warden } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.route('/').post(protect, warden, createRoom).get(protect, getAvailableRooms);
router.route('/:id').put(protect, warden, updateRoom).delete(protect, warden, deleteRoom);

export default router;
