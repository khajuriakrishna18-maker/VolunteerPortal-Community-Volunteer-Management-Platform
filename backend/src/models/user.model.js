import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema = new Schema({
    fullname: {
        type: String,
        required: true,
        trim: true,
        index: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: [true, "Password is required"]
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
        index: true,
    },
    phoneNumber: {
        type: String,
        required: [true, "Enter a phone number"],
        trim: true,
        validate: {
            validator: function (v) {
                return /^[6-9]\d{9}$/.test(v);
            },
            message: props => `${props.value} is not a valid phone number! Phone number must be 10 digits and start with 6, 7, 8, or 9.`
        }
    },
    isEmailVerified: {
        type: Boolean,
        default: false,
    },
    isVerified: {
        type: Boolean,
        default: false,
        index: true,
    },
    verificationStatus: {
        type: String,
        enum: ["not_verified", "pending", "verified", "rejected"],
        default: "not_verified",
    },
    organization: {
        type: String,
        trim: true,
    },
    idProofUrl: {
        type: String,
    },
    selfieUrl: {
        type: String,
    },
    refreshToken: {
        type: String,
    },
    joinedDrives: [
        {
            type: Schema.Types.ObjectId,
            ref: "Drive",
        }
    ],
    activeDrives: [
        {
            type: Schema.Types.ObjectId,
            ref: "Drive",
        }
    ]
},
    {
        timestamps: true,
    });
userSchema.pre("save", async function () {
    if (!this.isModified("password")) //check if password is not moddified skip the hashing
        return;
    this.password = await bcrypt.hash(this.password, 8);
}) //pre hook
userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password); //return is a boolean
}; //checkif Password is valid

userSchema.methods.generateAccessToken = function () {
    // Ensure expiresIn is a valid format: string (e.g., "15m", "1h") or number (seconds)
    const expiresIn = process.env.ACCESS_TOKEN_EXPIRY?.trim() || "15m";

    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            fullname: this.fullname,
            role: this.role,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: expiresIn,
        }
    )
};

userSchema.methods.generateRefreshToken = function () {
    // Ensure expiresIn is a valid format: string (e.g., "7d", "30d") or number (seconds)
    const expiresIn = process.env.REFRESH_TOKEN_EXPIRY?.trim() || "7d";

    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            fullname: this.fullname,
            role: this.role,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: expiresIn,
        }
    )
};

// Method to get populated active drives
userSchema.methods.getActiveDrives = function () {
    return this.populate("activeDrives");
};

// Method to get populated drive history
userSchema.methods.getDriveHistory = function () {
    return this.populate("joinedDrives");
};

export const User = mongoose.model("User", userSchema);