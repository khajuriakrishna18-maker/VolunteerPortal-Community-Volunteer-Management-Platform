import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const isVerifiedByAdmin = asyncHandler(async (req, res, next) => {
    // This middleware expects that req.user is already populated by verifyJWT middleware
    if (!req.user) {
        throw new ApiError(401, "Unauthorized: User not found");
    }

    // Role check: If admins don't need verification, you can allow them through, otherwise check isVerified
    if (req.user.role === "admin") {
        return next();
    }

    if (!req.user.isVerified) {
        throw new ApiError(403, "Forbidden: Your account is pending manual verification by an admin.");
    }

    next();
});

export const isAdmin = asyncHandler(async (req, res, next) => {
    if (!req.user) {
        throw new ApiError(401, "Unauthorized: User not found");
    }

    if (req.user.role !== "admin") {
        throw new ApiError(403, "Forbidden: Admin access required.");
    }

    next();
});
