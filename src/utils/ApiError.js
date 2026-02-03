class ApiError extends Error {
    constructor(
        statusCode,
        message = "Something went wrong",
        errors = [],
        stack,
    ) {
        super(message);
        // code to be sent in the response
        this.statusCode = statusCode;
        // errors is list of errors occured
        this.errors = errors;

        this.success = false;
        // set data to be null
        this.data = null;

        // stack trace if required
        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export default ApiError;
