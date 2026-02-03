import mongoose, { isValidObjectId } from "mongoose";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import Video from "../models/video.model.js";
import Like from "../models/likes.model.js";
import Comment from "../models/comment.model.js";
import { getPaginationParams } from "../utils/Pagination.js";

const getVideoComments = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { page, limit } = getPaginationParams(
        req.query?.page,
        req.query?.limit,
    );

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "videoId must be valid");
    }

    const comments = await Comment.aggregate([
        {
            $match: {
                video: mongoose.Types.ObjectId.createFromHexString(videoId),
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
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "user",
                pipeline: [
                    {
                        $project: {
                            username: 1,
                            fullName: 1,
                            avatar: 1,
                        },
                    },
                ],
            },
        },
        {
            $unwind: "$user",
        },
        {
            $lookup: {
                from: "likes",
                localField: "_id",
                foreignField: "comment",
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
        {
            $project: {
                _id: 1,
                content: 1,
                video: 1,
                owner: 1,
                user: 1,
                likeCount:1
            },
        },
    ]);

    res.status(200).json(new ApiResponse(200, "fetched comments", comments));
});

const createComment = asyncHandler(async (req, res) => {
    const { videoId, content } = req.body;

    if (!content || !content.trim()) {
        throw new ApiError(400, "Content required");
    }

    const video = await Video.findById(videoId);

    if (!video) {
        throw new ApiError(400, "no such video found");
    }

    const comment = new Comment({
        content: content,
        video: video._id,
        owner: req.user._id,
    });

    const savedComment = await comment.save();

    res.status(200).json(new ApiResponse(200, "comment added", savedComment));
});

const updateComment = asyncHandler(async (req, res) => {
    const { commentId, content } = req.body;

    if (!commentId || !content || !content.trim()) {
        throw new ApiError(400, "All details are required");
    }

    if (!isValidObjectId(commentId)) {
        throw new ApiError(400, "commentId invalid");
    }

    const comment = await Comment.findOne({
        _id: commentId,
        owner: req.user._id,
    });

    if (!comment) {
        throw new ApiError(400, "No such comment found");
    }

    comment.content = content.trim();

    const updatedComment = await comment.save();

    res.status(200).json(
        new ApiResponse(200, "comment updated", updatedComment),
    );
});

const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.body;

    if (!isValidObjectId(commentId)) {
        throw new ApiError(400, "commentId must be valid");
    }

    const comment = await Comment.findOne({
        _id: commentId,
        owner: req.user._id,
    });

    if (!comment) {
        throw new ApiError(400, "No such comment found");
    }

    // first we delete all the likes of the comment
    await Like.deleteMany({ comment: comment._id });

    await Comment.deleteOne({ _id: comment._id });

    res.status(204).json(
        new ApiResponse(204, "deleted comment", {}),
    );
});

export { getVideoComments, createComment, updateComment, deleteComment };
