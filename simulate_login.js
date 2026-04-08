import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import bcrypt from 'bcryptjs';

dotenv.config();

async function simulate() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const email = 'sabir@gmail.com';
        const password = 'Password@123'; // Assuming this is the password they set in the screenshot
        
        const user = await User.findOne({ email });
        console.log('User found:', !!user);
        
        if (user) {
            console.log('Comparing passwords...');
            const isMatch = await user.matchPassword(password);
            console.log('Match:', isMatch);
        }
    } catch (error) {
        console.error('SIMULATION ERROR:', error);
    } finally {
        await mongoose.disconnect();
    }
}

simulate();
