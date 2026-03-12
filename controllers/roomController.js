import Room from '../models/Room.js';

// @desc    Create a new room
// @route   POST /api/rooms
// @access  Private/Warden
export const createRoom = async (req, res) => {
    try {
        const { roomNumber, block, type, capacity } = req.body;

        const roomExists = await Room.findOne({ roomNumber, block });
        if (roomExists) {
            return res.status(400).json({ message: 'Room already exists in this block' });
        }

        const room = await Room.create({
            roomNumber,
            block,
            type,
            capacity,
            occupied: 0,
        });

        res.status(201).json(room);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all available rooms
// @route   GET /api/rooms
// @access  Private
export const getAvailableRooms = async (req, res) => {
    try {
        // Find rooms where occupied < capacity
        const rooms = await Room.find({ $expr: { $lt: ['$occupied', '$capacity'] } });
        res.json(rooms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update room details
// @route   PUT /api/rooms/:id
// @access  Private/Warden
export const updateRoom = async (req, res) => {
    try {
        const { roomNumber, block, type, capacity, occupied } = req.body;
        const room = await Room.findById(req.params.id);

        if (room) {
            room.roomNumber = roomNumber || room.roomNumber;
            room.block = block || room.block;
            room.type = type || room.type;
            room.capacity = capacity || room.capacity;

            if (occupied !== undefined) {
                if (occupied > room.capacity) {
                    return res.status(400).json({ message: 'Occupied count cannot exceed capacity' });
                }
                room.occupied = occupied;
            }

            const updatedRoom = await room.save();
            res.json(updatedRoom);
        } else {
            res.status(404).json({ message: 'Room not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// @desc    Delete a room
// @route   DELETE /api/rooms/:id
// @access  Private/Warden
export const deleteRoom = async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);
        if (room) {
            await room.deleteOne();
            res.json({ message: 'Room removed' });
        } else {
            res.status(404).json({ message: 'Room not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
