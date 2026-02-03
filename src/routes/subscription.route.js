import { Router } from "express";
import verifyJwt from "../middleware/verifyJwt.middleware.js";
import {
    channelSubscribedTo,
    channelSubscribers,
    subscribe,
    unSubscribe,
} from "../controllers/subscriptions.controller.js";

const subscriptionRouter = Router();

subscriptionRouter.use(verifyJwt);

subscriptionRouter.route("/subscribe").post(subscribe);
subscriptionRouter.route("/un-subscribe").delete(unSubscribe);
subscriptionRouter.route("/subscribers").get(channelSubscribers);
subscriptionRouter.route("/subscribed-to").get(channelSubscribedTo);

export default subscriptionRouter;
