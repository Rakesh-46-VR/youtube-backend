import mongoose, { isValidObjectId } from "mongoose";
import { Playlist } from "../models/playlists.model.js";
import Video from "../models/video.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import { getPaginationParams } from "../utils/Pagination.js";

const createPlaylist = asyncHandler(async (req, res) => {
    const { name, description } = req.body;

    if (!name.trim()) {
        throw new ApiError(400, "Playlist name is required");
    }

    const playlist = new Playlist({
        name: name.trim(),
        description: description || "",
        owner: req.user._id,
    });

    const savedPlaylist = await playlist.save();

    res.status(200).json(
        new ApiResponse(200, "Playlist created", savedPlaylist),
    );
});

const updatePlaylistDetails = asyncHandler(async (req, res) => {
    const { playlistId, name, description } = req.body;

    if (!name.trim()) {
        throw new ApiError(400, "Playlist name is required");
    }

    if (!isValidObjectId(playlistId)) {
        throw new ApiError(400, "playlistId invalid");
    }

    const existsPlaylist = await Playlist.findOne({
        _id: playlistId,
        owner: req.user._id,
    });

    if (!existsPlaylist) {
        throw new ApiError(400, "No such playlist exists");
    }

    const playlist = await Playlist.findByIdAndUpdate(
        existsPlaylist._id,
        {
            name: name.trim(),
            description: description.trim() || "",
        },
        { new: true },
    );

    res.status(200).json(new ApiResponse(200, "Playlist updated", playlist));
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.body;

    if (!playlistId || !videoId) {
        throw new ApiError(400, "Playlist Id and Video Id is required");
    }

    if (!isValidObjectId(videoId) && !isValidObjectId(playlistId)) {
        throw new ApiError(400, "playlistId and videoId must be valid");
    }

    const existsVideo = await Video.findById(videoId);

    if (!existsVideo) {
        throw new ApiError(400, "No such video exists");
    }

    const existsPlaylist = await Playlist.findOne({
        _id: playlistId,
        owner: req.user._id,
    });

    if (!existsPlaylist) {
        throw new ApiError(400, "No such playlist exists");
    }

    const playlist = await Playlist.findByIdAndUpdate(
        existsPlaylist._id,
        {
            $addToSet: {
                videos: mongoose.Types.ObjectId.createFromHexString(videoId),
            },
        },
        { new: true },
    );

    res.status(200).json(
        new ApiResponse(200, "Video added to playlist", playlist),
    );
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.body;

    if (!playlistId || !videoId) {
        throw new ApiError(400, "Playlist Id and Video Id is required");
    }

    if (!isValidObjectId(videoId) && !isValidObjectId(playlistId)) {
        throw new ApiError(400, "playlistId and videoId must be valid");
    }

    const existsPlaylist = await Playlist.findOne({
        _id: playlistId,
        owner: req.user._id,
        videos: videoId,
    });

    if (!existsPlaylist) {
        throw new ApiError(400, "No such playlist exists");
    }

    const playlist = await Playlist.findByIdAndUpdate(
        existsPlaylist._id,
        {
            $pull: {
                videos: mongoose.Types.ObjectId.createFromHexString(videoId),
            },
        },
        { new: true },
    );

    res.status(200).json(
        new ApiResponse(200, "Video removed from playlist", playlist),
    );
});

const deletePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.body;

    if (!playlistId) {
        throw new ApiError(400, "playlistId is required");
    }

    if (!isValidObjectId(playlistId)) {
        throw new ApiError(400, "playlistId must be valid");
    }

    const existsPlaylist = await Playlist.findOne({
        _id: playlistId,
        owner: req.user._id,
    });

    if (!existsPlaylist) {
        throw new ApiError(400, "No such playlist exists");
    }

    await Playlist.findByIdAndDelete(existsPlaylist._id);

    res.status(204).json(new ApiResponse(204, "Playlist deleted", {}));
});

const getPlaylistById = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;

    if (!isValidObjectId(playlistId)) {
        throw new ApiError(400, "playlistId invalid");
    }

    const playlist = await Playlist.aggregate([
        {
            $match: {
                _id: mongoose.Types.ObjectId.createFromHexString(playlistId),
            },
        },
        {
            $lookup: {
                from: "videos",
                localField: "videos",
                foreignField: "_id",
                as: "vidoesDetail",
            },
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "ownerDetails",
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
            $addFields: {
                owner: {
                    $first: "$ownerDetails",
                },
            },
        },
        {
            $project: {
                name: 1,
                description: 1,
                owner: 1,
                vidoesDetail: 1,
            },
        },
    ]);

    res.status(200).json(new ApiResponse(200, "", playlist));
});

const getUserPlaylists = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { page, limit } = getPaginationParams(
        req.query?.page,
        req.query?.limit,
    );

    if (!isValidObjectId(userId)) {
        throw new ApiError(400, "Invalid userId");
    }

    const playlists = await Playlist.find(
        { owner: userId },
        {},
        { skip: page * limit, limit },
    );

    res.status(200).json(new ApiResponse(200, "playlist fetched", playlists));
});

export {
    createPlaylist,
    updatePlaylistDetails,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    getPlaylistById,
    getUserPlaylists,
};
