import express from 'express';
import {
    applyForHostel,
    getApplications,
    approveApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { warden } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, applyForHostel)
    .get(protect, warden, getApplications);

router.route('/:id/approve')
    .put(protect, warden, approveApplication);

export default router;
