import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

async function test() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const user = await User.findOne({ email: 'sabir@gmail.com' });
        console.log('User found:', !!user);
        if (user) {
            user.isFirstLogin = false;
            console.log('Attempting to save user...');
            await user.save();
            console.log('User saved successfully!');
        }
    } catch (error) {
        console.error('SAVE ERROR MESSAGE:', error.message);
        if (error.errors) {
            console.error('VALIDATION ERRORS:', Object.keys(error.errors));
        }
    } finally {
        await mongoose.disconnect();
    }
}

test();
