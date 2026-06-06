import dotenv from "dotenv";
import connectDB from './db/DB.connect.js';
import { app } from "./app.js";

dotenv.config({
    path: "./.env"
});

let dbPromise = null;

const getDbConnection = () => {
    if (!dbPromise) {
        dbPromise = connectDB().catch(err => {
            console.error("MONGO db connection failed!!!", err);
            dbPromise = null;
            throw err;
        });
    }
    return dbPromise;
};

getDbConnection(); // Ensure DB is connected

app.on("error", (error) => {
    console.log("ERROR", error);
    throw error;
});

// Start HTTP server
getDbConnection().then(() => {
    const PORT = process.env.PORT || 8000;
    app.listen(PORT, () => {
        console.log(`Server is running at port: ${PORT}`);
    });
});

export default app;