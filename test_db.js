import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

console.log("MONGO_URI is:", process.env.MONGO_URI);

const testConnection = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        process.exit(0);
    } catch (error) {
        console.error(`MongoDB connection error:`, error);
        process.exit(1);
    }
};

testConnection();
