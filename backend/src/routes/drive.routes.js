import { Router } from "express";
import {
    createDrive,
    getActiveDrives,
    getAllDrives,
    getDriveById,
    updateDrive,
    deleteDrive,
    joinDrive,
    leaveDrive,
    getMyActiveDrives,
    getMyDriveHistory,
    getMyCreatedDrives,
    getMyDrivesCount,
    searchDrivesByLocation,
} from "../controllers/drive.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/all").get(getAllDrives);
router.route("/active").get(getActiveDrives);
router.route("/search").get(searchDrivesByLocation);

// All routes protected 
router.route("/:driveId").get(verifyJWT, getDriveById);
router.route("/create").post(verifyJWT, createDrive);
router.route("/:driveId/update").patch(verifyJWT, updateDrive);
router.route("/:driveId/delete").delete(verifyJWT, deleteDrive);
router.route("/:driveId/join").post(verifyJWT, joinDrive);
router.route("/:driveId/leave").post(verifyJWT, leaveDrive);
router.route("/my/active").get(verifyJWT, getMyActiveDrives);
router.route("/my/history").get(verifyJWT, getMyDriveHistory);
router.route("/my/created").get(verifyJWT, getMyCreatedDrives);
router.route("/my/count").get(verifyJWT, getMyDrivesCount);

export default router;
