import asyncHandler from "../utils/AsyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { uploadFile } from "../utils/Cloudinary.js";
import Video from "../models/video.model.js";
import { User } from "../models/user.model.js";
import mongoose, { isValidObjectId } from "mongoose";
import { getPaginationParams } from "../utils/Pagination.js";

const createVideo = asyncHandler(async (req, res) => {
    const { title, description, isPublished } = req.body;

    if (!title) {
        throw new ApiError(400, "title is required");
    }

    const thumbnailPath = Array.isArray(req.files?.thumbnail)
        ? req.files?.thumbnail.length > 0
            ? req.files?.thumbnail[0].path
            : null
        : null;
    const videoFilePath = Array.isArray(req.files?.videoFile)
        ? req.files?.videoFile.length > 0
            ? req.files?.videoFile[0].path
            : null
        : null;

    if (!thumbnailPath || !videoFilePath) {
        throw new ApiError(400, "thumbnail and video file is required");
    }

    const thumbnailResponse = await uploadFile(thumbnailPath);

    if (!thumbnailResponse || !thumbnailResponse.url) {
        throw new ApiError(500, "failed to upload thumbnail");
    }

    const videoFileResponse = await uploadFile(videoFilePath);

    if (!videoFileResponse || !videoFileResponse.url) {
        throw new ApiError(500, "failed to upload video file");
    }

    const video = new Video({
        title: title,
        description: description || "",
        duration: videoFileResponse?.duration || 0,
        isPublished: isPublished || true,
        thumbnail: thumbnailResponse.url,
        videoFile: videoFileResponse.url,
        owner: req.user._id,
    });

    const savedVideo = await video.save();

    res.status(200).json(new ApiResponse(200, "video saved", savedVideo));
});

const togglePublish = asyncHandler(async (req, res) => {
    const { videoId } = req.body;

    const existsVideo = await Video.findOne({
        _id: videoId,
        owner: req.user._id,
    });

    if (!existsVideo) {
        throw new ApiError(400, "No such video exists");
    }

    const previousState = existsVideo.isPublished;

    existsVideo.isPublished = !previousState;

    const result = await existsVideo.save();

    res.status(200).json(new ApiResponse(200, "Toggled publish", result));
});

const publishedVideos = asyncHandler(async (req, res) => {
    const { page, limit } = getPaginationParams(
        req.query?.page,
        req.query?.limit,
    );

    const username = req.params?.username || null;

    if (!username) {
        throw new ApiError(400, "No such channel found");
    }

    const user = await User.findOne({ username });

    if (!user) {
        throw new ApiError(400, "No such channel found");
    }

    const videos = await Video.find(
        { owner: user._id, isPublished: true },
        {},
        { skip: limit * page, limit },
    ).sort({ createdAt: -1 });

    res.status(200).json(new ApiResponse(200, "Fetched videos", videos));
});

const toggleHistory = asyncHandler(async (req, res) => {
    const { videoId } = req.body;

    if (!videoId) {
        throw new ApiError(400, "No such video");
    }

    const video = await Video.findById(videoId);

    if (!video) {
        throw new ApiError(400, "No such video");
    }

    const existsInHistory = await User.findOne({
        _id: req.user._id,
        watchHistory: video._id,
    });

    if (existsInHistory) {
        await User.findByIdAndUpdate(req.user._id, {
            $pull: {
                watchHistory: video._id,
            },
        });
        res.status(200).json(
            new ApiResponse(200, "removed video from watch history", {}),
        );
    } else {
        await User.findByIdAndUpdate(req.user._id, {
            $addToSet: {
                watchHistory: video._id,
            },
        });
        res.status(200).json(
            new ApiResponse(200, "added to watch history", {}),
        );
    }
});

const videoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!videoId) {
        throw new ApiError(400, "No such video");
    }

    const id = mongoose.Types.ObjectId.createFromHexString(videoId);

    const detailedVideo = await Video.aggregate([
        {
            $match: {
                _id: id,
                isPublished: true,
            },
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner",
                pipeline: [
                    {
                        $project: {
                            _id: 0,
                            username: 1,
                            fullName: 1,
                            avatar: 1,
                        },
                    },
                ],
            },
        },
        {
            $addFields: {
                owner: { $first: "$owner" },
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

    res.status(200).json(new ApiResponse(200, "video fetched", detailedVideo));
});

const updateVideoDetails = asyncHandler(async (req, res) => {
    const { videoId, title, description } = req.body;

    if (!videoId) {
        throw new ApiError(400, "VideoId is required");
    }

    const video = await Video.findOne({ _id: videoId, owner: req.user._id });

    if (!video) {
        throw new ApiError(400, "No such video found");
    }

    if (title && title.trim() !== "") {
        video.title = title;
    }
    if (description && description.trim() !== "") {
        video.description = description;
    }

    let message = "";
    const thumbnailPath = req.file?.path;

    if (thumbnailPath) {
        const thumbnailResponse = await uploadFile(thumbnailPath);

        if (thumbnailResponse) {
            video.thumbnail = thumbnailResponse.url;
        } else {
            message = "Failed to upload thumbnail.";
        }
    }
    const updatedVideo = await video.save();

    res.status(200).json(
        new ApiResponse(
            200,
            message
                ? `${message} Other details were updated successfully`
                : "Details updated",
            updatedVideo,
        ),
    );
});

const viewCount = asyncHandler(async (req, res) => {
    const { videoId } = req.body;

    if (!videoId || !isValidObjectId(videoId)) {
        throw new ApiResponse(400, "No such video found");
    }

    const video = await Video.findById(videoId);

    if (!video) {
        throw new ApiResponse(400, "No such video found");
    }

    await Video.findByIdAndUpdate(video._id, {
        $inc: { views: 1 },
    });

    res.status(200).json(new ApiResponse(200, "Updated Views", {}));
});

export {
    createVideo,
    togglePublish,
    publishedVideos,
    toggleHistory,
    videoById,
    updateVideoDetails,
    viewCount,
};
