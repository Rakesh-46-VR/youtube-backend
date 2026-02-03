import Subscription from "../models/subscription.model.js";
import { User } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";

const subscribe = asyncHandler(async (req, res) => {
    const { channelId } = req.body;

    if (!channelId) {
        throw new ApiError(400, "No such channel is present");
    }

    const channelExists = await User.findById(channelId);

    if (!channelExists) {
        throw new ApiError(400, "No such channel is present");
    }

    const existingSubscription = await Subscription.findOne({
        subscriber: req.user._id,
        channel: channelExists._id,
    });

    if (existingSubscription) {
        throw new ApiError(409, "Already subscribed");
    }
    const newSubscription = new Subscription({
        subscriber: req.user._id,
        channel: channelExists._id,
    });

    const subscription = await newSubscription.save();

    res.status(200).json(new ApiResponse(200, "subscribed", subscription));
});

const unSubscribe = asyncHandler(async (req, res) => {
    const { channelId } = req.body;

    if (!channelId) {
        throw new ApiError("No such channel is present");
    }

    const channelExists = await User.findById(channelId);

    if (!channelExists) {
        throw new ApiError("No such channel is present");
    }

    await Subscription.deleteOne({
        subscriber: req.user._id,
        channel: channelExists._id,
    });

    res.status(200).json(new ApiResponse(200, "unsubscribed", {}));
});

const channelSubscribers = asyncHandler(async (req, res) => {
    const subscribersList = await Subscription.aggregate([
        {
            $match: {
                channel: req.user._id,
            },
        },
        {
            $lookup: {
                from: "users",
                localField: "subscriber",
                foreignField: "_id",
                as: "subscribers",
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
                subscriber: { $first: "$subscribers" },
            },
        },
        {
            $project: {
                _id: 0,
                subscriber: 1,
            },
        },
        {
            $replaceRoot: {
                newRoot: "$subscriber",
            },
        },
    ]);

    res.status(200).json(
        new ApiResponse(200, "Fetched subscribers list", subscribersList),
    );
});

const channelSubscribedTo = asyncHandler(async (req, res) => {
    const subscribersList = await Subscription.aggregate([
        {
            $match: {
                subscriber: req.user._id,
            },
        },
        {
            $lookup: {
                from: "users",
                localField: "channel",
                foreignField: "_id",
                as: "subscribedTo",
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
                subscribedTo: { $first: "$subscribedTo" },
            },
        },
        {
            $project: {
                _id: 0,
                subscribedTo: 1,
            },
        },
        {
            $replaceRoot: {
                newRoot: "$subscribedTo",
            },
        },
    ]);

    res.status(200).json(
        new ApiResponse(200, "Fetched subscribers list", subscribersList),
    );
});

export { subscribe, unSubscribe, channelSubscribers, channelSubscribedTo };
