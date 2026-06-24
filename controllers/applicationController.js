import Application from "../models/Application.js";
import User from "../models/User.js";
import { allocateRoom, sortApplications } from "../utils/allocationLogic.js";
import { getDistanceFromHostel } from "../utils/distanceService.js";

// @desc    Apply for hostel
// @route   POST /api/applications
// @access  Private/Student
export const applyForHostel = async (req, res) => {
  try {
    const studentId = req.user._id;

    const existingApp = await Application.findOne({ studentId });
    if (existingApp) {
      return res.status(400).json({ message: "You have already applied" });
    }

    const { block, type, sharing, city, twelfthPercentage } = req.body;

    // Validate based on year
    const user = await User.findById(studentId);
    if (user.year === 1 && !twelfthPercentage) {
      return res
        .status(400)
        .json({
          message: "twelfthPercentage is required for first-year students",
        });
    }

    // Calculate distance automatically
    const distance = await getDistanceFromHostel(city);

    const application = await Application.create({
      studentId,
      preferences: { block, type, sharing },
      city,
      distance,
      twelfthPercentage,
      status: "Pending",
    });

    // Optionally update student's profile distance
    await User.findByIdAndUpdate(studentId, { distance });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all applications
// @route   GET /api/applications
// @access  Private/Warden
export const getApplications = async (req, res) => {
  try {
    let applications = await Application.find()
      .populate(
        "studentId",
        "name email role year CGPA twelfthPercentage distance",
      )
      .populate("allocatedRoom");

    // Use allocationLogic utility to return sorted applications based on priority
    applications = sortApplications(applications);

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve/Allocate application
// @route   PUT /api/applications/:id/approve
// @access  Private/Warden
export const approveApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).populate(
      "studentId",
    );

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    if (application.status === "Approved") {
      return res
        .status(400)
        .json({ message: "Application is already approved" });
    }

    const allocatedRoomId = await allocateRoom(application);

    if (allocatedRoomId) {
      application.status = "Approved";
      application.allocatedRoom = allocatedRoomId;
      const updatedApp = await application.save();

      res.json(updatedApp);
    } else {
      return res
        .status(400)
        .json({ message: "Rooms Full or No matching rooms found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
