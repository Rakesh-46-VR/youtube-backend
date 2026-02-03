import { Router } from "express";
import verifyJwt from "../middleware/verifyJwt.middleware.js";
import {
    addVideoToPlaylist,
    createPlaylist,
    deletePlaylist,
    getPlaylistById,
    getUserPlaylists,
    removeVideoFromPlaylist,
    updatePlaylistDetails,
} from "../controllers/playlist.controller.js";

const playlistRouter = Router();

playlistRouter.use(verifyJwt);

playlistRouter.route("/:playlistId").get(getPlaylistById);
playlistRouter.route("/user/:userId").get(getUserPlaylists);
playlistRouter.route("/").post(createPlaylist);
playlistRouter.route("/").patch(updatePlaylistDetails);
playlistRouter.route("/").delete(deletePlaylist);
playlistRouter.route("/add").patch(addVideoToPlaylist);
playlistRouter.route("/remove").patch(removeVideoFromPlaylist);

export default playlistRouter;
