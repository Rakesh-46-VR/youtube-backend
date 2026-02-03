import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
    try {
        const connection = await mongoose.connect(
            `${process.env.MONGODB_URL}/${DB_NAME}`,
        );

        if (connection) {
            console.log("Connected to MongoDb");
            console.table({
                host: connection.connection.host,
                database: connection.connection.db.databaseName,
            });
        }
    } catch (error) {
        throw error;
    }
};

export default connectDB;
