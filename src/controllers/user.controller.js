import asyncHandler from "../utils/AsyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import { uploadFile } from "../utils/Cloudinary.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const generateAccessAndRefreshTokens = async (user) => {
    try {
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        await User.findByIdAndUpdate(user._id, { $set: { refreshToken } });

        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "Failed to generate tokens");
    }
};

const register = asyncHandler(async (req, res) => {
    const { username, fullName, email, password } = req.body;

    if (
        [username, fullName, email, password].some(
            (ele) => ele === undefined || ele?.trim() === "",
        )
    ) {
        throw new ApiError(400, "All feilds are required");
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });

    if (existingUser) {
        throw new ApiError(409, "User exists");
    }

    const avatarLocalPath = Array.isArray(req.files?.avatar)
        ? req.files?.avatar[0]?.path
        : null;

    const coverImageLocalPath = Array.isArray(req.files?.coverImage)
        ? req.files?.coverImage[0]?.path
        : null;

    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar image is required");
    }

    const avatarResponse = await uploadFile(avatarLocalPath);
    const coverImageResponse = await uploadFile(coverImageLocalPath);

    const user = new User({
        username: username,
        email: email,
        password: password,
        fullName: fullName,
        avatar: avatarResponse?.url || "",
        coverImage: coverImageResponse?.url || "",
    });

    const result = await user.save();

    res.status(200).json(
        new ApiResponse(200, "User created successfully", result.public),
    );
});

const login = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    if ((!username && !email) || !password) {
        throw new ApiError(400, "Username or Email and Password is required");
    }

    const user = await User.findOne({ $or: [{ username }, { email }] });

    if (!user) {
        throw new ApiError(400, "Invalid credentials");
    }

    const isValidPassword = await user.checkPassword(password);

    if (!isValidPassword) {
        throw new ApiError(400, "Invalid credentials");
    }

    // generate tokens
    const { accessToken, refreshToken } =
        await generateAccessAndRefreshTokens(user);

    const options = {
        secure: true,
        httpOnly: true,
    };

    res.status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(200, "User Logged In", {
                accessToken,
                refreshToken,
                user: user.public,
            }),
        );
});

const logout = asyncHandler(async (req, res) => {
    const _id = req.user._id;

    await User.findOneAndUpdate({ _id }, { $set: { refreshToken: undefined } });

    const options = {
        secure: true,
        httpOnly: true,
    };

    res.clearCookie("accessToken", options);
    res.clearCookie("refreshToken", options);

    res.status(200).json(new ApiResponse(200, "Logged Out", {}));
});

const refreshTokens = asyncHandler(async (req, res) => {
    const incomingRefreshToken =
        req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized access");
    }

    const decoded = jwt.verify(
        incomingRefreshToken,
        process.env.REFRESH_TOKEN_SECRET,
    );

    const user = await User.findById(decoded?._id);

    if (!user) {
        throw new ApiError(401, "Unauthorized access");
    }

    // generate tokens
    const { accessToken, refreshToken } =
        await generateAccessAndRefreshTokens(user);

    const options = {
        secure: true,
        httpOnly: true,
    };

    res.status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(200, "Tokens refreshed", {
                accessToken,
                refreshToken,
                user: user.public,
            }),
        );
});

const changePassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
        throw new ApiError(400, "Old and New Passwords are required");
    }

    const isValidPassword = await req.user.checkPassword(oldPassword);

    if (!isValidPassword) {
        throw new ApiError(400, "Invalid Password");
    }

    const user = await User.findOneAndUpdate(
        req.user._id,
        {
            $set: { password: newPassword },
        },
        { new: true },
    );

    res.status(200).json(new ApiResponse(200, "Password updated", user.public));
});

const currentUser = asyncHandler(async (req, res) => {
    res.status(200).json(new ApiResponse(200, "Current user", req.user.public));
});

const updateDetails = asyncHandler(async (req, res) => {
    const { fullName } = req.body;

    if (!fullName) {
        throw new ApiError(400, "All details are required");
    }

    const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        { $set: { fullName: fullName } },
        { new: true },
    );

    res.status(200).json(
        new ApiResponse(200, "Updated profile details", updatedUser.public),
    );
});

const updateAvatar = asyncHandler(async (req, res) => {
    const avatarPath = req.file?.path;

    if (!avatarPath) {
        throw new ApiError(400, "Avatar file is required");
    }

    const avatarUploadResponse = await uploadFile(avatarPath);

    if (!avatarUploadResponse && !avatarUploadResponse.url) {
        throw new ApiError(500, "Failed to upload avatar");
    }

    const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: { avatar: avatarUploadResponse.url },
        },
        { new: true },
    );

    res.status(200).json(
        new ApiResponse(200, "Updated avatar successfully", updatedUser.public),
    );
});

const updateCoverImage = asyncHandler(async (req, res) => {
    const converImagePath = req.file?.path;

    if (!converImagePath) {
        throw new ApiError(400, "Avatar file is required");
    }

    const coverImageUploadResponse = await uploadFile(converImagePath);

    if (!coverImageUploadResponse && !coverImageUploadResponse.url) {
        throw new ApiError(500, "Failed to upload cover image");
    }

    const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: { coverImage: coverImageUploadResponse.url },
        },
        { new: true },
    );

    res.status(200).json(
        new ApiResponse(200, "Updated avatar successfully", updatedUser.public),
    );
});

const channelProfile = asyncHandler(async (req, res) => {
    const { username } = req.params;
    const currentUserId = new mongoose.Types.ObjectId(req.user._id);

    if (!username.trim()) {
        throw new ApiError(400, "No such channel present");
    }

    const result = await User.aggregate([
        {
            $match: {
                username: username.trim().toLowerCase(),
            },
        },
        {
            $lookup: {
                from: "subscriptions",
                let: { channelId: "$_id" },
                pipeline: [
                    {
                        $match: { $expr: { $eq: ["$channel", "$$channelId"] } },
                    },
                    { $count: "count" },
                ],
                as: "subscribers",
            },
        },
        {
            $lookup: {
                from: "subscriptions",
                let: { channelId: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: { $eq: ["$subscriber", "$$channelId"] },
                        },
                    },
                    { $count: "count" },
                ],
                as: "subscribedTo",
            },
        },
        {
            $lookup: {
                from: "subscriptions",
                let: {
                    channelId: "$_id",
                    currentUser: currentUserId,
                },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$channel", "$$channelId"] },
                                    { $eq: ["$subscriber", "$$currentUser"] },
                                ],
                            },
                        },
                    },
                ],
                as: "isSubscribed",
            },
        },
        {
            $addFields: {
                isSubscribed: { $gt: [{ $size: "$isSubscribed" }, 0] },
                subscribers: {
                    $first: "$subscribers.count",
                },
                subscribedTo: {
                    $first: "$subscribedTo.count",
                },
            },
        },
        {
            $project: {
                _id: 0,
                fullName: 1,
                username: 1,
                avatar: 1,
                coverImage: 1,
                subscribers: 1,
                subscribedTo: 1,
                isSubscribed: 1,
            },
        },
    ]);

    res.status(200).json(new ApiResponse(200, "fetched channel", result));
});

const watchHistory = asyncHandler(async (req, res) => {

    const data = await User.aggregate([
        {
            $match: {
                _id: req.user._id,
            },
        },
        {
            $lookup: {
                from: "videos",
                localField: "watchHistory",
                foreignField: "_id",
                as: "history",
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "owner",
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
                                $first: "$owner",
                            },
                        },
                    },
                ],
            },
        },
        {
            $project: {
                _id: 0,
                history: 1,
            },
        },
    ]);

    res.status(200).json(new ApiResponse(200, "Fetched watch history", data));
});

export {
    register,
    login,
    logout,
    refreshTokens,
    changePassword,
    currentUser,
    updateDetails,
    updateCoverImage,
    updateAvatar,
    channelProfile,
    watchHistory,
};
