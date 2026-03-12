import Transfer from '../models/Transfer.js';
import Room from '../models/Room.js';

// @desc    Request a room transfer
// @route   POST /api/transfers
// @access  Private/Student
export const requestTransfer = async (req, res) => {
    try {
        const studentId = req.user._id;

        const existingRequest = await Transfer.findOne({ studentId, status: 'Pending' });
        if (existingRequest) {
            return res.status(400).json({ message: 'You already have a pending transfer request' });
        }

        const { currentRoom, requestedRoom, requestedRoomId, reason } = req.body;

        const finalRequestedRoom = requestedRoom || requestedRoomId;

        if (!reason || reason.trim() === '') {
            return res.status(400).json({ message: 'Reason for transfer is mandatory' });
        }

        if (!currentRoom || !finalRequestedRoom) {
            return res.status(400).json({ message: 'Both current room and requested room are required.' });
        }

        // Find the room document using either roomNumber or block matching the finalRequestedRoom
        const requestedRoomDoc = await Room.findOne({
            $or: [
                { roomNumber: finalRequestedRoom },
                { block: finalRequestedRoom }
            ]
        });

        if (!requestedRoomDoc) {
            return res.status(404).json({ message: 'Requested room not found' });
        }

        const transfer = await Transfer.create({
            studentId,
            currentRoom,
            requestedRoom: requestedRoomDoc._id,
            reason,
            status: 'Pending',
        });

        res.status(201).json(transfer);
    } catch (error) {
        console.error("Transfer create error:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Approve/Reject transfer
// @route   PUT /api/transfers/:id/approve
// @access  Private/Warden
export const approveTransfer = async (req, res) => {
    try {
        const transfer = await Transfer.findById(req.params.id);

        if (!transfer) {
            return res.status(404).json({ message: 'Transfer request not found' });
        }

        if (transfer.status !== 'Pending') {
            return res.status(400).json({ message: 'Transfer is already processed' });
        }

        const { decision } = req.body; // 'Approved' or 'Rejected'

        if (decision === 'Approved') {
            const newRoom = await Room.findById(transfer.requestedRoom);
            const oldRoom = await Room.findById(transfer.currentRoom);

            if (!newRoom || newRoom.occupied >= newRoom.capacity) {
                return res.status(400).json({ message: 'Requested room is full or not found' });
            }

            // Perform transfer
            if (oldRoom && oldRoom.occupied > 0) oldRoom.occupied -= 1;
            newRoom.occupied += 1;

            if (oldRoom) await oldRoom.save();
            await newRoom.save();

            transfer.status = 'Approved';
            // Here you'd traditionally also update the Application's allocatedRoom field or User record if attached.
        } else {
            transfer.status = 'Rejected';
        }

        const updatedTransfer = await transfer.save();
        res.json(updatedTransfer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// @desc    Get all transfer requests
// @route   GET /api/transfers
// @access  Private/Warden
export const getTransfers = async (req, res) => {
    try {
        const transfers = await Transfer.find()
            .populate('studentId', 'name email year')
            .populate('currentRoom')
            .populate('requestedRoom');
        res.json(transfers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
