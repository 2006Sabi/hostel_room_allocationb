import mongoose from 'mongoose';

const settingsSchema = mongoose.Schema(
    {
        yearWeight: {
            type: Number,
            required: true,
            default: 40,
        },
        cgpaWeight: {
            type: Number,
            required: true,
            default: 40,
        },
        distanceWeight: {
            type: Number,
            required: true,
            default: 20,
        },
        autoAllocationEnabled: {
            type: Boolean,
            required: true,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;
