import dotenv from 'dotenv';
dotenv.config();

import connectDB from '../src/db/DB.connect.js';
import { app } from '../src/app.js';

// Cached DB connection for serverless warm starts
let dbPromise = null;

const getDbConnection = () => {
    if (!dbPromise) {
        dbPromise = connectDB().catch(err => {
            console.error("MONGO db connection failed!!!", err);
            dbPromise = null; // Reset on error to allow retry
            throw err;
        });
    }
    return dbPromise;
};

// Initiate DB connection immediately
getDbConnection();

// Export the Express app as the default export for Vercel
export default app;
