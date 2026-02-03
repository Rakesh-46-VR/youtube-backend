import mongoose, { Schema } from "mongoose";

const likeSchema = new Schema(
    {
        likedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        comment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Comment",
        },
        video: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Video",
        },
        tweet: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Tweet",
        },
    },
    { timestamps: true },
);

likeSchema.pre("validate", function () {
    const { tweet, video, comment } = {
        tweet: this.tweet !== undefined,
        video: this.video !== undefined,
        comment: this.comment !== undefined,
    };

    if ((tweet && video) || (video && comment) || (tweet && comment)) {
        this.invalidate(
            "likeType",
            "Only any one of tweet, comment and video id must be given as ref.",
        );
    } else if (!tweet && !video && !comment) {
        this.invalidate(
            "likeType",
            "One of tweet, comment and video id must be given as ref.",
        );
    }
});

const Like = mongoose.model("Like", likeSchema);

export default Like;
