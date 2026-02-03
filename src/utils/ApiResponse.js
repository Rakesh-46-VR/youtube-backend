class ApiResponse {
    constructor(statusCode, message="Success", data) {
        // code to be sent in the response
        this.statusCode = statusCode;
        // message for the client
        this.message = message;
        // set data to be sent to the client
        this.data = data;
        // true if statucCode < 400 else false
        this.success = statusCode < 400;
    }
}

export default ApiResponse;