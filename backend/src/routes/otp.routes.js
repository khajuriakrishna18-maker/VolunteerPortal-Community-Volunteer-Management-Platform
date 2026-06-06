import { Router } from "express";
import {
    sendVerificationOTP,
    verifyOTP,
    resendOTP
} from "../controllers/otp.controller.js";

const router = Router();

// Send OTP for email verification
router.route("/send").post(sendVerificationOTP);

// Verify OTP
router.route("/verify").post(verifyOTP);

// Resend OTP
router.route("/resend").post(resendOTP);

export default router;
