import { Router } from "express";
import verifyJwt from "../middleware/verifyJwt.middleware.js";
import {
    createVideo,
    publishedVideos,
    toggleHistory,
    togglePublish,
    updateVideoDetails,
    videoById,
    viewCount,
} from "../controllers/video.controller.js";
import { upload } from "../middleware/multer.middleware.js";

const videoRouter = Router();

videoRouter.use(verifyJwt);

videoRouter.route("/create").post(
    upload.fields([
        {
            name: "thumbnail",
            maxCount: 1,
        },
        {
            name: "videoFile",
            maxCount: 1,
        },
    ]),
    createVideo,
);

videoRouter.route("/published").patch(togglePublish);
videoRouter.route("/views").patch(viewCount);
videoRouter.route("/:username").get(publishedVideos);
videoRouter.route("/history").patch(toggleHistory);
videoRouter.route("/watch/:videoId").get(videoById);
videoRouter
    .route("/update")
    .patch(upload.single("thumbnail"), updateVideoDetails);

export default videoRouter;
