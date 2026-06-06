import { v2 as cloudinary } from "cloudinary"; // To upload files to cloud
import fs from "fs"; //For File handling

const uploadFileOnCloudinary = async (localfilepath) => {
    try {
        if (!localfilepath) {
            return null;
        }

        // Configure at call time so dotenv has loaded
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
        });

        //upload file
        const responce = await cloudinary.uploader.upload(localfilepath, {
            resource_type: "auto",
        });
        fs.unlinkSync(localfilepath); // remove the local file after cloud upload
        return responce;
    } catch (error) {
        console.error("Cloudinary upload error:", error.message || error);
        // Safely remove the locally saved temp file
        try {
            if (fs.existsSync(localfilepath)) {
                fs.unlinkSync(localfilepath);
            }
        } catch { }
        return null;
    }
}

export { uploadFileOnCloudinary };