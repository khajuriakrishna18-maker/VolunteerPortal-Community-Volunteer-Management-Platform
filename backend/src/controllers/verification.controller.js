import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponce } from "../utils/ApiResponce.js";
import { User } from "../models/user.model.js";
import { uploadFileOnCloudinary } from "../utils/cloudinary.js";

// Submit verification request — user uploads idProof + selfie
const submitVerification = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { organization } = req.body;

    // req.files is set by multer upload.fields()
    const idProofLocalPath = req.files?.idProof?.[0]?.path;
    const selfieLocalPath = req.files?.selfie?.[0]?.path;

    if (!idProofLocalPath) {
        throw new ApiError(400, "ID proof file is required");
    }
    if (!selfieLocalPath) {
        throw new ApiError(400, "Selfie file is required");
    }

    // Upload both files to Cloudinary
    const idProofResult = await uploadFileOnCloudinary(idProofLocalPath);
    if (!idProofResult?.url) {
        throw new ApiError(500, "Failed to upload ID proof");
    }

    const selfieResult = await uploadFileOnCloudinary(selfieLocalPath);
    if (!selfieResult?.url) {
        throw new ApiError(500, "Failed to upload selfie");
    }

    // Update user with verification docs and set status to pending
    const updatedUser = await User.findByIdAndUpdate(
        userId,
        {
            $set: {
                idProofUrl: idProofResult.url,
                selfieUrl: selfieResult.url,
                organization: organization || "",
                verificationStatus: "pending",
            },
        },
        { new: true }
    ).select("-password -refreshToken");

    if (!updatedUser) {
        throw new ApiError(404, "User not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponce(
                200,
                { user: updatedUser },
                "Verification request submitted successfully"
            )
        );
});

// Admin: fetch all unverified (pending) users
const fetchUnverfifiedUsers = asyncHandler(async (req, res) => {
    const UnverifiedUsers = await User.find({
        $or: [
            { isVerified: false, verificationStatus: "pending" },
            { isVerified: false, verificationStatus: "not_verified" },
        ]
    }).select("-password -refreshToken");

    if (!UnverifiedUsers) {
        throw new ApiError(404, "No unverified accounts found");
    }

    return res
        .status(200)
        .json(
            new ApiResponce(
                200,
                { UnverifiedUsers },
                "Unverified users fetched successfully"
            )
        );
});

// Admin: verify selected users
const VerifyUsers = asyncHandler(async (req, res) => {
    const { userIds } = req.body;
    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
        throw new ApiError(400, "No array of user IDs provided");
    }

    const result = await User.updateMany(
        { _id: { $in: userIds } },
        {
            $set: {
                isVerified: true,
                verificationStatus: "verified",
            },
        }
    );

    if (result.matchedCount === 0) {
        throw new ApiError(404, "No users found with those IDs");
    }

    return res
        .status(200)
        .json(
            new ApiResponce(200, {
                verifiedCount: result.modifiedCount,
            }, "Users verified successfully")
        );
});

// Admin: reject selected users
const RejectUsers = asyncHandler(async (req, res) => {
    const { userIds } = req.body;
    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
        throw new ApiError(400, "No array of user IDs provided");
    }

    const result = await User.updateMany(
        { _id: { $in: userIds } },
        {
            $set: {
                isVerified: false,
                verificationStatus: "rejected",
            },
        }
    );

    if (result.matchedCount === 0) {
        throw new ApiError(404, "No users found with those IDs");
    }

    return res
        .status(200)
        .json(
            new ApiResponce(200, {
                rejectedCount: result.modifiedCount,
            }, "Users rejected successfully")
        );
});

export {
    submitVerification,
    fetchUnverfifiedUsers,
    VerifyUsers,
    RejectUsers,
};