import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ['student', 'warden'],
            default: 'student',
        },
        year: {
            type: Number,
        },
        city: {
            type: String,
        },
        CGPA: {
            type: Number,
        },
        distance: {
            type: Number, // distance from hometown (km)
        },
        registerNumber: {
            type: String,
        },
        department: {
            type: String,
        },
        isFirstLogin: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Hash password and lowercase email before saving
userSchema.pre('save', async function () {
    if (this.isModified('email')) {
        this.email = this.email.toLowerCase();
    }

    if (!this.isModified('password')) {
        return;
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);
export default User;
