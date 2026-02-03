import { Router } from "express";
import verifyJwt from "../middleware/verifyJwt.middleware.js";
import {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
} from "../controllers/like.controller.js";

const likeRouter = Router();

likeRouter.use(verifyJwt);

likeRouter.route("/video").post(toggleVideoLike);
likeRouter.route("/tweet").post(toggleTweetLike);
likeRouter.route("/comment").post(toggleCommentLike);

export default likeRouter;
