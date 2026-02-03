import dotenv from "dotenv";
dotenv.config({ path: ".env" });

import app from "./app.js";
import connectDB from "./db/index.js";
import { configureCloudinary } from "./utils/Cloudinary.js";

const PORT = process.env.PORT || 5000;

(async () => {
    connectDB()
        .then(() => {
            configureCloudinary();

            app.on("error", (error) => {
                console.log("App error :", error.message);
            });

            app.listen(PORT, (error) => {
                if (error instanceof Error) {
                    app.emit("error", error);
                } else {
                    console.log(`Server live at : http://localhost:${PORT}`);
                }
            });
        })
        .catch((error) => {
            console.log("MongoDB Connection Error :", error);
        });
})();
