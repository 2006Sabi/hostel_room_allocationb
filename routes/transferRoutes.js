import express from 'express';
import {
    requestTransfer,
    approveTransfer,
    getTransfers,
} from '../controllers/transferController.js';
import { protect } from '../middleware/authMiddleware.js';
import { warden } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, requestTransfer)
    .get(protect, warden, getTransfers);

router.route('/:id/approve')
    .put(protect, warden, approveTransfer);

export default router;
