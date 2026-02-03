import { Router } from "express";
import verifyJwt from "../middleware/verifyJwt.middleware.js";
import {
    createComment,
    deleteComment,
    getVideoComments,
    updateComment,
} from "../controllers/comment.controller.js";

const commentRouter = Router();

commentRouter.use(verifyJwt);

commentRouter.route("/:videoId").get(getVideoComments);
commentRouter.route("/").post(createComment);
commentRouter.route("/").delete(deleteComment);
commentRouter.route("/").patch(updateComment);

export default commentRouter;
