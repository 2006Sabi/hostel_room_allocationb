import mongoose from 'mongoose';

const applicationSchema = mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        preferences: {
            block: { type: String, required: true },
            type: { type: String, required: true }, // 'Single', 'Double', 'Triple'
            sharing: { type: String }, // e.g. "Yes" or "No" or specific count
        },
        specialCategory: { type: String, default: 'None' },
        message: { type: String },
        status: {
            type: String,
            enum: ['Pending', 'Approved', 'Rejected'],
            default: 'Pending',
        },
        allocatedRoom: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Room',
        },
        city: {
            type: String,
        },
        distance: {
            type: Number,
        }
    },
    {
        timestamps: true,
    }
);

const Application = mongoose.model('Application', applicationSchema);
export default Application;
