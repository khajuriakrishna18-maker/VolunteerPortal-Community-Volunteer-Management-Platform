import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { ApiError } from "./utils/ApiError.js";

const app = express();
// Allow any origin (reflects request Origin). Required for credentials: true — cannot use "*".
app.use(
    cors({
        origin: true,
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

//routes
import userRouter from "./routes/user.routes.js";
import driveRouter from "./routes/drive.routes.js";
import verificationRouter from "./routes/verification.routes.js"
// TODO: OTP functionality - commented out for future reintroduction
// import otpRouter from "./routes/otp.routes.js";


app.use("/api/v1/users", userRouter);
app.use("/api/v1/drives", driveRouter);
app.use("/api/v1/verify", verificationRouter)
// TODO: OTP functionality - commented out for future reintroduction
// app.use("/api/v1/otp", otpRouter);
app.get("/", (req, res) => {
    res.status(200).json({ status: "ok", message: "Volunteer API" });
});

// Error handling middleware 
app.use((err, req, res, next) => {
    // If error is not an instance of ApiError, convert it
    if (!(err instanceof ApiError)) {
        const statusCode = err.statusCode || 500;
        const message = err.message || "Internal Server Error";
        err = new ApiError(statusCode, message);
    }

    res.status(err.statusCode).json({
        success: err.success,
        message: err.message,
        errors: err.errors,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

export default app;
export { app };