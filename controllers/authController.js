import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import { getDistanceFromCity } from "../utils/distanceService.js";

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      year,
      CGPA,
      twelfthPercentage,
      city,
      registerNumber,
      department,
    } = req.body;
    const normalizedEmail = email.toLowerCase();

    // Validate based on year
    if (year === 1 && !twelfthPercentage) {
      return res
        .status(400)
        .json({
          message: "twelfthPercentage is required for first-year students",
        });
    }
    if (year > 1 && !CGPA) {
      return res
        .status(400)
        .json({
          message: "CGPA is required for second-year and above students",
        });
    }

    // Calculate distance automatically
    const distance = await getDistanceFromCity(city);

    const userExists = await User.findOne({ email: normalizedEmail });

    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role,
      year,
      CGPA,
      twelfthPercentage,
      city,
      distance,
      registerNumber,
      department,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        year: user.year,
        CGPA: user.CGPA,
        twelfthPercentage: user.twelfthPercentage,
        city: user.city,
        distance: user.distance,
        createdAt: user.createdAt,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });

    if (user && (await user.matchPassword(password))) {
      const isFirst = user.isFirstLogin;

      if (isFirst) {
        user.isFirstLogin = false;
        await user.save();
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        year: user.year,
        CGPA: user.CGPA,
        twelfthPercentage: user.twelfthPercentage,
        city: user.city,
        distance: user.distance,
        registerNumber: user.registerNumber,
        department: user.department,
        isFirstLogin: isFirst,
        createdAt: user.createdAt,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = req.user;
    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        year: user.year,
        CGPA: user.CGPA,
        twelfthPercentage: user.twelfthPercentage,
        city: user.city,
        distance: user.distance,
        registerNumber: user.registerNumber,
        department: user.department,
        createdAt: user.createdAt,
      });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;

      // Allow updating specific metrics safely converting strings to Numbers where expected
      if (req.body.year !== undefined)
        user.year = req.body.year === "" ? null : Number(req.body.year);
      if (req.body.CGPA !== undefined)
        user.CGPA = req.body.CGPA === "" ? null : Number(req.body.CGPA);
      if (req.body.twelfthPercentage !== undefined)
        user.twelfthPercentage =
          req.body.twelfthPercentage === ""
            ? null
            : Number(req.body.twelfthPercentage);

      if (req.body.city !== undefined) {
        user.city = req.body.city;
        user.distance = await getDistanceFromCity(req.body.city);
      } else if (req.body.distance !== undefined) {
        user.distance =
          req.body.distance === "" ? null : Number(req.body.distance);
      }

      if (req.body.registerNumber !== undefined)
        user.registerNumber = req.body.registerNumber;
      if (req.body.department !== undefined)
        user.department = req.body.department;

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        year: updatedUser.year,
        CGPA: updatedUser.CGPA,
        twelfthPercentage: updatedUser.twelfthPercentage,
        city: updatedUser.city,
        distance: updatedUser.distance,
        registerNumber: updatedUser.registerNumber,
        department: updatedUser.department,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc    Get distance from city
// @route   GET /api/auth/distance
// @access  Public
export const getDistance = async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) {
      return res.status(400).json({ message: "City is required" });
    }

    const distance = await getDistanceFromCity(city);

    if (distance === null) {
      return res.status(404).json({ message: "Invalid city name" });
    }

    res.json({ distance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
