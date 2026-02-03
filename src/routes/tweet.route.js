import { Router } from "express";
import verifyJwt from "../middleware/verifyJwt.middleware.js";
import { createTweet, deleteTweet, getUserTweets, updateTweet } from "../controllers/tweet.controller.js";

const tweetRouter = Router();

tweetRouter.use(verifyJwt);

tweetRouter.route("/").get(getUserTweets);
tweetRouter.route("/").post(createTweet);
tweetRouter.route("/").delete(deleteTweet);
tweetRouter.route("/").patch(updateTweet)

export default tweetRouter;
