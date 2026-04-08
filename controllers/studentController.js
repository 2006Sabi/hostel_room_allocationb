import Application from '../models/Application.js';
import Room from '../models/Room.js';
import Notification from '../models/Notification.js';

// @desc    Get student application status
// @route   GET /api/student/status
// @access  Private/Student
export const getStudentStatus = async (req, res) => {
    try {
        const application = await Application.findOne({ studentId: req.user._id })
            .populate('allocatedRoom');

        if (!application) {
            // Return 200 with null 
            // to stop browser devtools from aggressively logging a 404 error natively
            return res.status(200).json(null);
        }

        // Format for frontend
        const formattedApp = {
            ...application._doc,
            appliedDate: application.createdAt,
            roomId: application.allocatedRoom ? application.allocatedRoom : {
                block: application.preferences?.block,
                totalRooms: 'Pending'
            }
        };

        res.json(formattedApp);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get available rooms aggregated by block for student
// @route   GET /api/student/rooms
// @access  Private/Student
export const getStudentRooms = async (req, res) => {
    try {
        // Aggregate rooms by block to match frontend expectations
        const rooms = await Room.aggregate([
            {
                $group: {
                    _id: "$block",
                    block: { $first: "$block" },
                    totalRooms: { $sum: "$capacity" },
                    occupiedRooms: { $sum: "$occupied" }
                }
            }
        ]);
        res.json(rooms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Student apply for room
// @route   POST /api/student/apply
// @access  Private/Student
export const applyForRoom = async (req, res) => {
    try {
        const studentId = req.user._id;

        const existingApp = await Application.findOne({ studentId });
        if (existingApp) {
            return res.status(400).json({ message: 'You have already applied' });
        }

        const { roomId, message, type, sharing, specialCategory } = req.body; // roomId is actually the block name from our aggregation

        const application = await Application.create({
            studentId,
            preferences: { block: roomId, type: type || 'Any', sharing: sharing || 'Any' },
            specialCategory: specialCategory || 'None',
            message: message,
            status: 'Pending',
        });

        res.status(201).json(application);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Cancel application
// @route   DELETE /api/student/cancel/:id
// @access  Private/Student
export const cancelApplication = async (req, res) => {
    try {
        const application = await Application.findOne({ _id: req.params.id, studentId: req.user._id });

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        if (application.status === 'Approved') {
            return res.status(400).json({ message: 'Cannot cancel an approved application. Please contact warden.' });
        }

        await application.deleteOne();
        res.json({ message: 'Application cancelled successfully' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get student notifications
// @route   GET /api/student/notifications
// @access  Private/Student
export const getStudentNotifications = async (req, res) => {
    try {
        const user = req.user;
        console.log(`DEBUG: user.email: ${user.email}, user.createdAt: ${user.createdAt}`);
        
        let targetFilter = ['All'];
        if (user.year === 1) {
            targetFilter.push('1st Year');
        } else if (user.year === 2) {
            targetFilter.push('2nd Year');
        } else if (user.year >= 3) {
            targetFilter.push('Finals');
        }

        const notifications = await Notification.find({
            target: { $in: targetFilter },
            createdAt: { $gte: user.createdAt }
        }).sort({ createdAt: -1 });

        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

