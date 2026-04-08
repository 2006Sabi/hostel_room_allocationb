import User from '../models/User.js';
import Room from '../models/Room.js';
import Application from '../models/Application.js';
import Transfer from '../models/Transfer.js';
import Settings from '../models/Settings.js';
import Notification from '../models/Notification.js';

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private/Warden
export const getStudents = async (req, res) => {
    try {
        const students = await User.find({ role: 'student' }).select('-password');
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a student
// @route   DELETE /api/admin/students/:id
// @access  Private/Warden
export const deleteStudent = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            await user.deleteOne();
            res.json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Warden
export const getDashboardStats = async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({ role: 'student' });

        const rooms = await Room.find();
        const totalRooms = rooms.length;
        const occupiedRooms = rooms.reduce((acc, room) => acc + (room.occupied > 0 ? 1 : 0), 0);
        const availableRooms = totalRooms - occupiedRooms;

        const pendingApplications = await Application.countDocuments({ status: 'Pending' });
        const pendingTransfers = await Transfer.countDocuments({ status: 'Pending' });

        res.json({
            totalStudents,
            totalRooms,
            occupiedRooms,
            availableRooms,
            pendingApplications,
            pendingTransfers
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all applications (re-using logic or extending)
// @route   GET /api/admin/applications
// @access  Private/Warden
export const getAllApplications = async (req, res) => {
    try {
        const applications = await Application.find()
            .populate('studentId', 'name email year CGPA distance')
            .populate('allocatedRoom');
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

import { sortApplications, allocateRoom, groupNearbyStudents } from '../utils/allocationLogic.js';

// @desc    Run auto-allocation for all pending applications
// @route   POST /api/admin/allocate-all
// @access  Private/Warden
export const allocateAllRooms = async (req, res) => {
    try {
        // 1. Fetch all pending applications
        const pendingApplications = await Application.find({ status: 'Pending' })
            .populate('studentId');

        if (pendingApplications.length === 0) {
            return res.json({ message: 'No pending applications to allocate' });
        }

        // 2. Group them based on proximity (and same preference)
        const applicationGroups = groupNearbyStudents(pendingApplications);

        let allocatedCount = 0;
        let pendingCount = 0;

        // 3. Loop through groups and allocate
        for (const group of applicationGroups) {
            const allocatedRoomId = await allocateRoom(group);

            if (allocatedRoomId) {
                // Update all applications in the group
                for (const app of group) {
                    app.status = 'Approved';
                    app.allocatedRoom = allocatedRoomId;
                    await app.save();
                    allocatedCount++;
                }
            } else {
                // If group allocation fails, try individual allocation within the group (optional)
                // For now, follow the requirement: group students if possible, fallback to individual if not.
                // Wait, if allocateRoom returned null for the group, it means no room fits the WHOLE group.
                // We should then try each student individually.
                
                for (const app of group) {
                    const individualRoomId = await allocateRoom(app);
                    if (individualRoomId) {
                        app.status = 'Approved';
                        app.allocatedRoom = individualRoomId;
                        await app.save();
                        allocatedCount++;
                    } else {
                        pendingCount++;
                    }
                }
            }
        }

        res.json({
            message: 'Allocation processed successfully',
            processed: sortedApplications.length,
            allocated: allocatedCount,
            remainedPending: pendingCount
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get allocation settings
// @route   GET /api/admin/settings
// @access  Private/Warden
export const getSettings = async (req, res) => {
    try {
        let settings = await Settings.findOne();
        if (!settings) {
            settings = await Settings.create({});
        }
        res.json(settings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update allocation settings
// @route   PUT /api/admin/settings
// @access  Private/Warden
export const updateSettings = async (req, res) => {
    try {
        let settings = await Settings.findOne();
        const { yearWeight, cgpaWeight, distanceWeight, autoAllocationEnabled } = req.body;

        if (settings) {
            settings.yearWeight = yearWeight ?? settings.yearWeight;
            settings.cgpaWeight = cgpaWeight ?? settings.cgpaWeight;
            settings.distanceWeight = distanceWeight ?? settings.distanceWeight;
            settings.autoAllocationEnabled = autoAllocationEnabled ?? settings.autoAllocationEnabled;
            await settings.save();
        } else {
            settings = await Settings.create(req.body);
        }
        res.json(settings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reject application
// @route   PUT /api/admin/applications/:id/reject
// @access  Private/Warden
export const rejectApplication = async (req, res) => {
    try {
        const application = await Application.findById(req.params.id);
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }
        application.status = 'Rejected';
        await application.save();
        res.json(application);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all notifications
// @route   GET /api/admin/notifications
// @access  Private/Warden
export const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find().sort({ createdAt: -1 });
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new notification
// @route   POST /api/admin/notifications
// @access  Private/Warden
export const createNotification = async (req, res) => {
    try {
        const { title, message, target } = req.body;
        const notification = await Notification.create({ title, message, target });
        res.status(201).json(notification);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a notification
// @route   DELETE /api/admin/notifications/:id
// @access  Private/Warden
export const deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }
        await notification.deleteOne();
        res.json({ message: 'Notification removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
