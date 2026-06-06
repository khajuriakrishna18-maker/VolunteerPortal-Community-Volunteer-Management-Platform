import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Middleware to check if user's email is verified
export const verifyEmailStatus = asyncHandler(async (req, res, next) => {
    // This middleware should be used after verifyJWT
    if (!req.user) {
        throw new ApiError(401, "Unauthorized request");
    }

    if (!req.user.isEmailVerified) {
        throw new ApiError(403, "Please verify your email to access this resource");
    }

    next();
});
