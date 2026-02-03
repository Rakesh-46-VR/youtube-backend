import Like from "../models/likes.model.js";
import Video from "../models/video.model.js";
import Comment from "../models/comment.model.js";
import Tweet from "../models/tweets.model.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import ApiError from "../utils/ApiError.js";

const toggleVideoLike = asyncHandler(async (req, res) => {
    const { videoId } = req.body;

    if (!videoId) {
        throw new ApiError(400, "VideoId is required");
    }

    const video = await Video.findById(videoId);

    if (!video) {
        throw new ApiError(400, "Video does not exists");
    }

    const existsLike = await Like.findOne({
        video: video._id,
        likedBy: req.user._id,
    });

    if (existsLike) {
        const like = await Like.findByIdAndDelete(existsLike._id);
        res.status(200).json(
            new ApiResponse(200, "Like removed from video", like),
        );
    } else {
        const videoLike = new Like({
            video: video._id,
            likedBy: req.user._id,
        });

        const like = await videoLike.save();

        res.status(200).json(new ApiResponse(200, "Like added to video", like));
    }
});

const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.body;

    if (!commentId) {
        throw new ApiError(400, "commentId is required");
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
        throw new ApiError(400, "Comment does not exists");
    }

    const existsLike = await Like.findOne({
        comment: comment._id,
        likedBy: req.user._id,
    });

    if (existsLike) {
        const like = await Like.findByIdAndDelete(existsLike._id);
        res.status(200).json(
            new ApiResponse(200, "Like removed from comment", like),
        );
    } else {
        const commentLike = new Like({
            comment: comment._id,
            likedBy: req.user._id,
        });

        const like = await commentLike.save();

        res.status(200).json(
            new ApiResponse(200, "Like added to comment", like),
        );
    }
});

const toggleTweetLike = asyncHandler(async (req, res) => {
    const { tweetId } = req.body;

    if (!tweetId) {
        throw new ApiError(400, "tweetId is required");
    }

    const tweet = await Tweet.findById(tweetId);

    if (!tweet) {
        throw new ApiError(400, "Tweet does not exists");
    }

    const existsLike = await Like.findOne({
        tweet: tweet._id,
        likedBy: req.user._id,
    });

    if (existsLike) {
        const like = await Like.findByIdAndDelete(existsLike._id);
        res.status(200).json(
            new ApiResponse(200, "Like removed from tweet", like),
        );
    } else {
        const tweetLike = new Like({
            tweet: tweet._id,
            likedBy: req.user._id,
        });

        const like = await tweetLike.save();

        res.status(200).json(new ApiResponse(200, "Like added to tweet", like));
    }
});

export { toggleVideoLike, toggleCommentLike, toggleTweetLike };
