import { Router } from "express";
import { getChannelStats, getChannelVideosStats } from "../controllers/stats.controller.js";
import verifyJwt from "../middleware/verifyJwt.middleware.js";

const statsRouter = Router();

statsRouter.use(verifyJwt);

statsRouter.route("/channel").get(getChannelStats);
statsRouter.route("/videos").get(getChannelVideosStats);

export default statsRouter;
