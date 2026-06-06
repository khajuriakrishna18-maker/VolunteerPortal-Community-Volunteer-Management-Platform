import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponce } from "../utils/ApiResponce.js";
import { User } from "../models/user.model.js";
import { generateOTP, sendOTPEmail } from "../services/emailService.js";
import { OTP } from "../models/OTP.model.js";

const registerUser = asyncHandler(async (req, res) => {
    const { fullname, email, password, phoneNumber } = req.body;

    // Validate required fields
    if ([fullname, email, password, phoneNumber].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "All fields are required");
    }

    // Check if user already exists
    const isExisting = await User.findOne({
        $or: [{ email: email.toLowerCase() }, { phoneNumber }]
    });

    if (isExisting) {
        if (isExisting.email === email.toLowerCase()) {
            throw new ApiError(409, "Email already exists");
        }
        if (isExisting.phoneNumber === phoneNumber) {
            throw new ApiError(409, "Phone number already registered");
        }
    }

    // Create user
    const user = await User.create({
        fullname,
        email: email.toLowerCase(),
        password,
        phoneNumber,
        isEmailVerified: false,
    });

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    if (!createdUser) {
        throw new ApiError(500, "Error creating new user");
    }

    // Generate and send OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP to database
    await OTP.create({
        userId: user._id,
        email: email.toLowerCase(),
        otp,
        expiresAt,
    });

    // Send OTP email
    try {
        await sendOTPEmail(email, otp, fullname);
    } catch (error) {
        // If email sending fails, still return success but notify
        console.error("Failed to send OTP email:", error);
        return res
            .status(201)
            .json(
                new ApiResponce(
                    201,
                    createdUser,
                    "User registered successfully, but failed to send verification email. Please request a new OTP."
                )
            );
    }

    return res
        .status(201)
        .json(
            new ApiResponce(
                201,
                { user: createdUser, email: createdUser.email },
                "User registered successfully! Please check your email for verification OTP."
            )
        );
})

const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(400, "All fields require");
    };

    const user = await User.findOne({ email })
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        throw new ApiError(410, "Invalid Credentials");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );
    console.log(loggedInUser);

    const options = {
        httpOnly: true,
        secure: true,
    }

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponce(200, {
                user: loggedInUser, accessToken, refreshToken
            },
                "User logged in successfully"
            )
        );

});
const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: undefined
            }
        },
        {
            new: true
        }
    )
    const options = {
        httpOnly: true,
        secure: true,
    }
    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(
            new ApiResponce(200, null, "User logged out successfully")
        );
});
const changeCurrentPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
        throw new ApiError(400, "Old password and new password are required");
    };

    if (oldPassword === newPassword) {
        throw new ApiError(400, "New password must be different from old password");
    };

    const user = await User.findById(req.user?._id)
    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

    if (!isPasswordCorrect) {
        throw new ApiError(400, "Invalid old password");
    }

    user.password = newPassword;
    await user.save({ validateBeforeSave: true });

    return res
        .status(200)
        .json(new ApiResponce(200, {}, "Password changed successful"))
}
);
export {
    registerUser,
    loginUser,
    changeCurrentPassword,
    logoutUser,
}