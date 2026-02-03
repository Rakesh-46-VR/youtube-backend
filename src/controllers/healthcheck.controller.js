import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";

const healthcheck = asyncHandler(async (req, res) => {
    res.status(200).json(new ApiResponse(200, "All ok", {}));
});

export { healthcheck };
