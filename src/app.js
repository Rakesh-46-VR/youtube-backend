import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRouter from "./routes/user.route.js";
import subscriptionRouter from "./routes/subscription.route.js";
import videoRouter from "./routes/video.route.js";
import healthcheckRouter from "./routes/healthcheck.route.js";
import tweetRouter from "./routes/tweet.route.js";
import commentRouter from "./routes/comment.route.js";
import playlistRouter from "./routes/playlist.route.js";
import likeRouter from "./routes/likes.route.js";
import statsRouter from "./routes/stats.route.js";
import apiErrorHandler from "./middleware/apiError.middleware.js";

const app = express();

// client -> json, urlencoded
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ limit: "16kb", extended: true }));
app.use(express.static("public"));

// cors
app.use(
    cors({
        origin: process.env.ALLOWED_ORIGIN,
        credentials: true,
        optionsSuccessStatus: 200,
    }),
);

// cookies parser
app.use(cookieParser());

// router configuration
app.use("/api/v1/users", userRouter);
app.use("/api/v1/subscription", subscriptionRouter);
app.use("/api/v1/video", videoRouter);
app.use("/api/v1/healthcheck", healthcheckRouter);
app.use("/api/v1/tweet", tweetRouter);
app.use("/api/v1/comment", commentRouter);
app.use("/api/v1/playlist", playlistRouter);
app.use("/api/v1/like", likeRouter);
app.use("/api/v1/stats", statsRouter);

app.use(apiErrorHandler);

export default app;
