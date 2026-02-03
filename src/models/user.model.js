import mongoose from "mongoose";
import bcrypt from "bcrypt";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
import jwt from "jsonwebtoken";

const UserSchema = new mongoose.Schema(
    {
        watchHistory: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Video",
        }],
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        fullName: {
            type: String,
            required: true,
            trim: true,
        },
        avatar: {
            type: String,
            required: true,
        },
        coverImage: {
            type: String,
        },
        password: {
            type: String,
            required: true,
            trim: true,
        },
        refreshToken: {
            type: String,
        },
        isLoggedIn: {
            type: Boolean,
            enum: [true, false],
        },
    },
    { timestamps: true },
);

// plugins
UserSchema.plugin(mongooseAggregatePaginate);

// will update password to hashed only when .save() is called
UserSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    const hashed = await bcrypt.hash(this.password, 10);
    this.password = hashed;
});

// better when we have to just find and update without actually having to find the user first and then update
UserSchema.pre("findOneAndUpdate", async function () {
    const update = this.getUpdate();

    if (!update?.$set?.password) return;

    const hashed = await bcrypt.hash(update.$set.password, 10);
    update.$set.password = hashed;
});

// updateOne and updateMany will not handle this password hashing unless specified

UserSchema.methods.checkPassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

UserSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            username: this.username,
            fullname: this.fullName,
            avatar: this.avatar,
            email: this.email,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
        },
    );
};

UserSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
        },
    );
};

UserSchema.virtual("public").get(function () {
    return {
        _id: this._id,
        username: this.username,
        email: this.email,
        fullName: this.fullName,
        avatar: this.avatar,
        coverImage: this.coverImage,
    };
});

export const User = mongoose.model("User", UserSchema);
