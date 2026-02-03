import { isValidObjectId } from "mongoose";
import Tweet from "../models/tweets.model.js";
import Like from "../models/likes.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import { getPaginationParams } from "../utils/Pagination.js";

const createTweet = asyncHandler(async (req, res) => {
    const { content } = req.body;

    if (!content || !content.trim()) {
        throw new ApiError(400, "All details required");
    }

    const tweet = new Tweet({
        content: content,
        owner: req.user._id,
    });

    const savedTweet = await tweet.save();

    res.status(201).json(new ApiResponse(201, "tweet created", savedTweet));
});

const getUserTweets = asyncHandler(async (req, res) => {
    const { page, limit } = getPaginationParams(
        req.query?.page,
        req.query?.limit,
    );

    const userTweets = await Tweet.aggregate([
        {
            $match: {
                owner: req.user._id,
            },
        },
        {
            $sort: {
                createdAt: -1,
            },
        },
        {
            $skip: page * limit,
        },
        {
            $limit: limit,
        },
        {
            $lookup: {
                from: "likes",
                localField: "_id",
                foreignField: "tweet",
                pipeline: [
                    {
                        $count: "count",
                    },
                ],
                as: "likes",
            },
        },
        {
            $addFields: {
                likeCount: {
                    $ifNull: [{ $arrayElemAt: ["$likes.count", 0] }, 0],
                },
            },
        },
        {
            $unset: "likes",
        },
    ]);

    res.status(200).json(
        new ApiResponse(200, "fetched current user tweets", userTweets),
    );
});

const updateTweet = asyncHandler(async (req, res) => {
    const { tweetId, content } = req.body;

    if (!content || !content.trim()) {
        throw new ApiError(400, "All details are required");
    }

    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "tweetId invalid");
    }

    const tweet = await Tweet.findOne({
        _id: tweetId,
        owner: req.user._id,
    });

    if (!tweet) {
        throw new ApiError(400, "No such tweet found");
    }

    tweet.content = content.trim();

    const updatedTweet = await tweet.save();

    res.status(200).json(new ApiResponse(200, "tweet updated", updatedTweet));
});

const deleteTweet = asyncHandler(async (req, res) => {
    const { tweetId } = req.body;

    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "tweetId must be valid");
    }

    const tweet = await Tweet.findOne({
        _id: tweetId,
        owner: req.user._id,
    });

    if (!tweet) {
        throw new ApiError(400, "No such tweet found");
    }

    // first we delete all the likes of the tweet
    await Like.deleteMany({ tweet: tweet._id });

    await Tweet.deleteOne({ _id: tweet._id });

    res.status(204).json(
        new ApiResponse(204, "deleted tweet", {}),
    );
});

export { createTweet, getUserTweets, updateTweet, deleteTweet };
