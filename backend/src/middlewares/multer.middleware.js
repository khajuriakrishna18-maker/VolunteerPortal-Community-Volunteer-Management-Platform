import multer from "multer";

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Vercel has a read-only filesystem; use /tmp for serverless
        cb(null, process.env.VERCEL ? "/tmp" : "./public/temp")
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname)
    }
});

export const upload = multer({ storage: storage });
