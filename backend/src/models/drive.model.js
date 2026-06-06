import mongoose, { Schema } from "mongoose";

const driveSchema = new Schema(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
            index: true,
        },
        location: {
            type: String,
            required: [true, "Location is required"],
            trim: true,
        },
        volunteersNeeded: {
            type: Number,
            required: [true, "Number of volunteers needed is required"],
            min: [1, "At least 1 volunteer is needed"],
        },
        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true,
        },
        expirationDate: {
            type: Date,
            required: [true, "Expiration date is required"],
            index: true,
        },
        isActive: {
            type: Boolean,
            default: true,
            index: true,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        volunteers: [
            {
                type: Schema.Types.ObjectId,
                ref: "User",
            }
        ],
    },
    {
        timestamps: true,
    }
);

// Virtual field to check if the drive is expired based on current date
driveSchema.virtual("isExpired").get(function () {
    return new Date() > this.expirationDate;
});

// Middleware to automatically set isActive to false if expirationDate has passed
driveSchema.pre("save", function (next) {
    if (new Date() > this.expirationDate) {
        this.isActive = false;
    }
    next();
});

// Method to manually expire a drive
driveSchema.methods.expireDrive = function () {
    this.isActive = false;
    return this.save();
};

// Method to activate a drive (if not expired)
driveSchema.methods.activateDrive = function () {
    if (new Date() <= this.expirationDate) {
        this.isActive = true;
        return this.save();
    }
    throw new Error("Cannot activate an expired drive");
};

// Method to add a volunteer to the drive
driveSchema.methods.addVolunteer = async function (userId) {
    if (this.volunteers.length >= this.volunteersNeeded) {
        throw new Error("Drive is already full");
    }
    if (!this.volunteers.includes(userId)) {
        this.volunteers.push(userId);
    }
    return this.save();
};

// Method to remove a volunteer from the drive
driveSchema.methods.removeVolunteer = async function (userId) {
    this.volunteers = this.volunteers.filter(
        id => id.toString() !== userId.toString()
    );
    return this.save();
};

// Virtual field to get remaining volunteer spots
driveSchema.virtual("remainingSpots").get(function () {
    return this.volunteersNeeded - this.volunteers.length;
});

// Virtual field to check if drive is full
driveSchema.virtual("isFull").get(function () {
    return this.volunteers.length >= this.volunteersNeeded;
});

// Static method to get all active drives
driveSchema.statics.getActiveDrives = function () {
    return this.find({
        isActive: true,
        expirationDate: { $gt: new Date() },
    }).populate("createdBy", "fullname email");
};

// Static method to get expired drives
driveSchema.statics.getExpiredDrives = function () {
    return this.find({
        $or: [
            { isActive: false },
            { expirationDate: { $lte: new Date() } },
        ],
    }).populate("createdBy", "fullname email");
};

export const Drive = mongoose.model("Drive", driveSchema);
