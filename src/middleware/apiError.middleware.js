import ApiError from "../utils/ApiError.js";

function apiErrorHandler(err, req, res, next) {
    // Handle only ApiError
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            success: err.success,
            message: err.message,          
        });
    }

    // Delegate everything else to Express default handler
    next(err);
}

export default apiErrorHandler;
