import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import Video from "../models/video.model.js";
import Subscription from "../models/subscription.model.js";
import asyncHandler from "../utils/AsyncHandler.js";
import { getPaginationParams } from "../utils/Pagination.js";

const getChannelStats = asyncHandler(async (req, res) => {
    const videoStats = await Video.aggregate([
        {
            $match: {
                owner: req.user._id,
            },
        },
        {
            $lookup: {
                from: "likes",
                localField: "_id",
                foreignField: "video",
                pipeline: [
                    {
                        $count: "count",
                    },
                ],
                as: "likeCount",
            },
        },
        {
            $group: {
                _id: null,
                likesCount: {
                    $sum: {
                        $arrayElemAt: ["$likeCount.count", 0],
                    },
                },
                videoCount: { $sum: 1 },
                viewsCount: {
                    $sum: "$views",
                },
            },
        },
    ]);

    const subscribers = await Subscription.find({
        channel: req.user._id,
    }).countDocuments();

    const data = {
        videoStats,
        subscribers,
    };

    res.status(200).json(new ApiResponse(200, "Channel Stats", data));
});

const getChannelVideosStats = asyncHandler(async (req, res) => {
    const { page, limit } = getPaginationParams(
        req.query?.page,
        req.query?.limit,
    );

    const videoStats = await Video.aggregate([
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
                foreignField: "video",
                pipeline: [
                    {
                        $count: "count",
                    },
                ],
                as: "likeCount",
            },
        },
        {
            $lookup: {
                from: "comments",
                localField: "_id",
                foreignField: "video",
                pipeline: [
                    {
                        $count: "count",
                    },
                ],
                as: "commentCount",
            },
        },
        {
            $addFields: {
                likeCount: {
                    $ifNull: [{ $arrayElemAt: ["$likeCount.count", 0] }, , 0],
                },
                commentCount: {
                    $ifNull: [
                        { $arrayElemAt: ["$commentCount.count", 0] },
                        ,
                        0,
                    ],
                },
            },
        },
        {
            $project: {
                title: 1,
                thumbnail: 1,
                views: 1,
                likeCount: 1,
                commentCount: 1,
                createdAt: 1,
                updatedAt: 1,
            },
        },
    ]);

    res.status(200).json(new ApiResponse(200, "Channel Videos", videoStats));
});

export { getChannelStats, getChannelVideosStats };
