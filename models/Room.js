import mongoose from 'mongoose';

const roomSchema = mongoose.Schema(
    {
        roomNumber: {
            type: String,
            required: true,
        },
        block: {
            type: String,
            required: true,
        },
        type: {
            type: String, // e.g. 'Single', 'Double', 'Triple'
            required: true,
        },
        capacity: {
            type: Number,
            required: true,
        },
        occupied: {
            type: Number,
            required: true,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

const Room = mongoose.model('Room', roomSchema);
export default Room;
