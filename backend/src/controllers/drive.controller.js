import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponce } from "../utils/ApiResponce.js";
import { Drive } from "../models/drive.model.js";
import { User } from "../models/user.model.js";

// Create a new drive
const createDrive = asyncHandler(async (req, res) => {
    const { title, location, volunteersNeeded, description, expirationDate } = req.body;

    // Validate required fields
    if ([title, location, description].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "Title, location, and description are required");
    }

    if (!volunteersNeeded || volunteersNeeded < 1) {
        throw new ApiError(400, "At least 1 volunteer is needed");
    }

    if (!expirationDate) {
        throw new ApiError(400, "Expiration date is required");
    }

    // Check if expiration date is in the future
    if (new Date(expirationDate) <= new Date()) {
        throw new ApiError(400, "Expiration date must be in the future");
    }

    // Create the drive
    const drive = await Drive.create({
        title,
        location,
        volunteersNeeded,
        description,
        expirationDate: new Date(expirationDate),
        createdBy: req.user._id,
    });

    const createdDrive = await Drive.findById(drive._id)
        .populate("createdBy", "fullname email");

    if (!createdDrive) {
        throw new ApiError(500, "Error creating drive");
    }

    return res
        .status(201)
        .json(new ApiResponce(201, createdDrive, "Drive created successfully"));
});

// Get all active drives
const getActiveDrives = asyncHandler(async (req, res) => {
    const drives = await Drive.find({
        isActive: true,
        expirationDate: { $gt: new Date() },
    })
        .populate("createdBy", "fullname email")
        .populate("volunteers", "fullname email")
        .sort({ createdAt: -1 });

    return res
        .status(200)
        .json(new ApiResponce(200, drives, "Active drives fetched successfully"));
});

// Get all drives (including expired)
const getAllDrives = asyncHandler(async (req, res) => {
    const drives = await Drive.find()
        .populate("createdBy", "fullname email")
        .populate("volunteers", "fullname email")
        .sort({ createdAt: -1 });

    return res
        .status(200)
        .json(new ApiResponce(200, drives, "All drives fetched successfully"));
});

// Get a single drive by ID
const getDriveById = asyncHandler(async (req, res) => {
    const { driveId } = req.params;

    const drive = await Drive.findById(driveId)
        .populate("createdBy", "fullname email")
        .populate("volunteers", "fullname email");

    if (!drive) {
        throw new ApiError(404, "Drive not found");
    }

    return res
        .status(200)
        .json(new ApiResponce(200, drive, "Drive fetched successfully"));
});

// Update a drive (only creator or admin can update)
const updateDrive = asyncHandler(async (req, res) => {
    const { driveId } = req.params;
    const { title, location, volunteersNeeded, description, expirationDate } = req.body;

    const drive = await Drive.findById(driveId);

    if (!drive) {
        throw new ApiError(404, "Drive not found");
    }

    // Check if user is the creator or admin
    if (drive.createdBy.toString() !== req.user._id.toString() && req.user.role !== "admin") {
        throw new ApiError(403, "You are not authorized to update this drive");
    }

    // Update fields if provided
    if (title) drive.title = title;
    if (location) drive.location = location;
    if (volunteersNeeded) drive.volunteersNeeded = volunteersNeeded;
    if (description) drive.description = description;
    if (expirationDate) drive.expirationDate = new Date(expirationDate);

    await drive.save();

    const updatedDrive = await Drive.findById(driveId)
        .populate("createdBy", "fullname email")
        .populate("volunteers", "fullname email");

    return res
        .status(200)
        .json(new ApiResponce(200, updatedDrive, "Drive updated successfully"));
});

// Delete a drive (only creator or admin can delete)
const deleteDrive = asyncHandler(async (req, res) => {
    const { driveId } = req.params;

    const drive = await Drive.findById(driveId);

    if (!drive) {
        throw new ApiError(404, "Drive not found");
    }

    // Check if user is the creator or admin
    if (drive.createdBy.toString() !== req.user._id.toString() && req.user.role !== "admin") {
        throw new ApiError(403, "You are not authorized to delete this drive");
    }

    // Remove drive from all volunteers' lists
    await User.updateMany(
        { $or: [{ activeDrives: driveId }, { joinedDrives: driveId }] },
        { $pull: { activeDrives: driveId, joinedDrives: driveId } }
    );

    await Drive.findByIdAndDelete(driveId);

    return res
        .status(200)
        .json(new ApiResponce(200, null, "Drive deleted successfully"));
});

// Join a drive
const joinDrive = asyncHandler(async (req, res) => {
    const { driveId } = req.params;
    const userId = req.user._id;

    const drive = await Drive.findById(driveId);

    if (!drive) {
        throw new ApiError(404, "Drive not found");
    }

    // Check if drive is active
    if (!drive.isActive || new Date() > drive.expirationDate) {
        throw new ApiError(400, "Cannot join an expired or inactive drive");
    }

    // Check if drive is full
    if (drive.volunteers.length >= drive.volunteersNeeded) {
        throw new ApiError(400, "Drive is already full");
    }

    // Check if user already joined
    if (drive.volunteers.includes(userId)) {
        throw new ApiError(400, "You have already joined this drive");
    }

    // Add volunteer to drive
    drive.volunteers.push(userId);
    await drive.save();

    // Add drive to user's lists
    const user = await User.findById(userId);

    if (!user.joinedDrives.includes(driveId)) {
        user.joinedDrives.push(driveId);
    }

    if (!user.activeDrives.includes(driveId)) {
        user.activeDrives.push(driveId);
    }

    await user.save();

    const updatedDrive = await Drive.findById(driveId)
        .populate("createdBy", "fullname email")
        .populate("volunteers", "fullname email");

    return res
        .status(200)
        .json(new ApiResponce(200, updatedDrive, "Successfully joined the drive"));
});

// Leave a drive
const leaveDrive = asyncHandler(async (req, res) => {
    const { driveId } = req.params;
    const userId = req.user._id;

    const drive = await Drive.findById(driveId);

    if (!drive) {
        throw new ApiError(404, "Drive not found");
    }

    // Check if user is in the drive
    if (!drive.volunteers.includes(userId)) {
        throw new ApiError(400, "You are not a member of this drive");
    }

    // Remove volunteer from drive
    drive.volunteers = drive.volunteers.filter(
        id => id.toString() !== userId.toString()
    );
    await drive.save();

    // Remove drive from user's active drives (keep in history)
    const user = await User.findById(userId);
    user.activeDrives = user.activeDrives.filter(
        id => id.toString() !== driveId.toString()
    );
    await user.save();

    const updatedDrive = await Drive.findById(driveId)
        .populate("createdBy", "fullname email")
        .populate("volunteers", "fullname email");

    return res
        .status(200)
        .json(new ApiResponce(200, updatedDrive, "Successfully left the drive"));
});

// Get user's active drives
const getMyActiveDrives = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id)
        .populate({
            path: "activeDrives",
            populate: {
                path: "createdBy volunteers",
                select: "fullname email"
            }
        });

    return res
        .status(200)
        .json(new ApiResponce(200, user.activeDrives, "Active drives fetched successfully"));
});

// Get user's drive history
const getMyDriveHistory = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id)
        .populate({
            path: "joinedDrives",
            populate: {
                path: "createdBy volunteers",
                select: "fullname email"
            }
        });

    return res
        .status(200)
        .json(new ApiResponce(200, user.joinedDrives, "Drive history fetched successfully"));
});

// Get drives created by the current user
const getMyCreatedDrives = asyncHandler(async (req, res) => {
    const drives = await Drive.find({ createdBy: req.user._id })
        .populate("createdBy", "fullname email")
        .populate("volunteers", "fullname email")
        .sort({ createdAt: -1 });

    return res
        .status(200)
        .json(new ApiResponce(200, drives, "Created drives fetched successfully"));
});

// Get count of drives joined by the user
const getMyDrivesCount = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const drivesJoinedCount = user.joinedDrives.length;
    const activeDrivesCount = user.activeDrives.length;

    // Count drives created by this user
    const drivesCreatedCount = await Drive.countDocuments({ createdBy: req.user._id });

    return res
        .status(200)
        .json(new ApiResponce(200, {
            drivesJoined: drivesJoinedCount,
            activeDrives: activeDrivesCount,
            drivesCreated: drivesCreatedCount
        }, "Drives count fetched successfully"));
});

// Search active drives by location
const searchDrivesByLocation = asyncHandler(async (req, res) => {
    const { location } = req.query;

    if (!location || location.trim() === "") {
        throw new ApiError(400, "Location query is required");
    }

    const drives = await Drive.find({
        location: { $regex: location, $options: "i" },
        isActive: true,
        expirationDate: { $gt: new Date() },
    })
        .populate("createdBy", "fullname email")
        .populate("volunteers", "fullname email")
        .sort({ createdAt: -1 });

    return res
        .status(200)
        .json(new ApiResponce(200, drives, `Drives found for location: ${location}`));
});

export {
    createDrive,
    getActiveDrives,
    getAllDrives,
    getDriveById,
    updateDrive,
    deleteDrive,
    joinDrive,
    leaveDrive,
    getMyActiveDrives,
    getMyDriveHistory,
    getMyCreatedDrives,
    getMyDrivesCount,
    searchDrivesByLocation,
};
