import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

const configureCloudinary = () => {
    
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
    });
};

const uploadFile = async (filePath) => {
    try {
        if (typeof filePath === "string" && fs.existsSync(filePath)) {
            const uploadResponse = await cloudinary.uploader.upload(filePath, {
                resource_type: "auto",
            });

            fs.unlinkSync(filePath);
            return uploadResponse;
        }

        return null;
    } catch (error) {
        console.log(error);
        fs.unlinkSync(filePath);
        return null;
    }
};

export { configureCloudinary, uploadFile };
