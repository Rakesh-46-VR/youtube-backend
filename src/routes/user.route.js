import { Router } from "express";
import {
    login,
    register,
    logout,
    refreshTokens,
    updateDetails,
    currentUser,
    updateAvatar,
    updateCoverImage,
    changePassword,
    channelProfile,
    watchHistory,
} from "../controllers/user.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import verifyJwt from "../middleware/verifyJwt.middleware.js";

const userRouter = Router();

userRouter.route("/register").post(
    upload.fields([
        {
            name: "avatar",
            maxCount: 1
        },
        {
            name: "coverImage",
            maxCount: 1
        }
    ]),
    register,
);

userRouter.route("/login").post(login);
userRouter.route("/refresh-tokens").post(refreshTokens);

// secure routes
userRouter.route("/logout").post(verifyJwt, logout);

// profile
userRouter.route("/profile").get(verifyJwt, currentUser);
userRouter.route("/profile").patch(verifyJwt, updateDetails);
userRouter.route("/profile/password").patch(verifyJwt, changePassword);
userRouter
    .route("/profile/avatar")
    .patch(verifyJwt, upload.single("avatar"), updateAvatar);
userRouter
    .route("/profile/cover-image")
    .patch(verifyJwt, upload.single("coverImage"), updateCoverImage);
userRouter.route("/c/:username").get(verifyJwt, channelProfile)
userRouter.route("/history").get(verifyJwt, watchHistory)

export default userRouter;
