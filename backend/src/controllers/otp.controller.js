import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponce } from "../utils/ApiResponce.js";
import { OTP } from "../models/OTP.model.js";
import { User } from "../models/user.model.js";
import { generateOTP, sendOTPEmail } from "../services/emailService.js";

// Send OTP to user's email
const sendVerificationOTP = asyncHandler(async (req, res) => {
    const { email, fullname } = req.body;

    if (!email || !fullname) {
        throw new ApiError(400, "Email and fullname are required");
    }

    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    // Check if already verified
    if (user.isEmailVerified) {
        throw new ApiError(400, "Email is already verified");
    }

    // Generate OTP
    const otp = generateOTP();

    // Set expiration time (10 minutes from now)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Delete any existing OTP for this user
    await OTP.deleteMany({ userId: user._id });

    // Save OTP to database
    await OTP.create({
        userId: user._id,
        email: email.toLowerCase(),
        otp,
        expiresAt,
    });

    // Send OTP via email
    try {
        await sendOTPEmail(email, otp, fullname);
    } catch (error) {
        // If email sending fails, delete the OTP
        await OTP.deleteOne({ userId: user._id });
        throw new ApiError(500, "Failed to send verification email. Please try again.");
    }

    return res
        .status(200)
        .json(
            new ApiResponce(
                200,
                { email },
                "Verification OTP sent to your email successfully"
            )
        );
});

// Verify OTP
const verifyOTP = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        throw new ApiError(400, "Email and OTP are required");
    }

    // Find the OTP record
    const otpRecord = await OTP.findOne({
        email: email.toLowerCase(),
        otp: otp.trim(),
    });

    if (!otpRecord) {
        throw new ApiError(400, "Invalid OTP");
    }

    // Check if OTP has expired
    if (new Date() > otpRecord.expiresAt) {
        // Delete expired OTP
        await OTP.deleteOne({ _id: otpRecord._id });
        throw new ApiError(400, "OTP has expired. Please request a new one.");
    }

    // Find and update user
    const user = await User.findById(otpRecord.userId);
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    // Mark email as verified
    user.isEmailVerified = true;
    await user.save({ validateBeforeSave: false });

    // Delete the used OTP
    await OTP.deleteOne({ _id: otpRecord._id });

    // Generate tokens for auto-login after verification
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    const verifiedUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    const options = {
        httpOnly: true,
        secure: true,
    };

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponce(
                200,
                {
                    user: verifiedUser,
                    accessToken,
                    refreshToken,
                },
                "Email verified successfully!"
            )
        );
});

// Resend OTP
const resendOTP = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        throw new ApiError(400, "Email is required");
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    // Check if already verified
    if (user.isEmailVerified) {
        throw new ApiError(400, "Email is already verified");
    }

    // Generate new OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Delete old OTP and create new one
    await OTP.deleteMany({ userId: user._id });
    await OTP.create({
        userId: user._id,
        email: email.toLowerCase(),
        otp,
        expiresAt,
    });

    // Send OTP via email
    try {
        await sendOTPEmail(email, otp, user.fullname);
    } catch (error) {
        await OTP.deleteOne({ userId: user._id });
        throw new ApiError(500, "Failed to send verification email. Please try again.");
    }

    return res
        .status(200)
        .json(
            new ApiResponce(
                200,
                { email },
                "New verification OTP sent to your email"
            )
        );
});

export {
    sendVerificationOTP,
    verifyOTP,
    resendOTP
};
