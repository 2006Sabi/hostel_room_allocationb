import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected for Seeding');

        const adminExists = await User.findOne({ email: 'adminhostel@gmail.com' });
        if (adminExists) {
            console.log('Admin already exists. Updating password...');
            adminExists.password = 'Password@123';
            await adminExists.save();
            console.log('✅ Admin password updated successfully!');
        } else {
            const admin = await User.create({
                name: 'System Admin',
                email: 'adminhostel@gmail.com',
                password: 'Password@123',
                role: 'warden'
            });
            console.log('✅ Default Admin created successfully:');
            console.log(`Email: ${admin.email}`);
            console.log(`Password: Password@123`);
        }
        process.exit(0);
    } catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
};

createAdmin();
