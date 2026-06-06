import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/roleChecks.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import {
    submitVerification,
    fetchUnverfifiedUsers,
    VerifyUsers,
    RejectUsers,
} from "../controllers/verification.controller.js";

const router = Router();

// User submits verification with file uploads (idProof + selfie → temp → Cloudinary)
router.route("/submit").post(
    verifyJWT,
    upload.fields([
        { name: "idProof", maxCount: 1 },
        { name: "selfie", maxCount: 1 },
    ]),
    submitVerification
);

// Admin routes
router.route("/unverified").get(verifyJWT, isAdmin, fetchUnverfifiedUsers);
router.route("/verify").post(verifyJWT, isAdmin, VerifyUsers);
router.route("/reject").post(verifyJWT, isAdmin, RejectUsers);

export default router;