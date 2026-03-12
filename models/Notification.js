import mongoose from 'mongoose';

const notificationSchema = mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    target: {
        type: String,
        enum: ['All', '1st Year', '2nd Year', 'Finals'],
        default: 'All'
    }
}, {
    timestamps: true
});

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
