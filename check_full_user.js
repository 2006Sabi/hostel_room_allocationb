import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

async function check() {
    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.findOne({ email: 'sabir@gmail.com' });
    console.log(JSON.stringify(user, null, 2));
    await mongoose.disconnect();
}

check();
