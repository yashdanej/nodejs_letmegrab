export const globalErrorHandler = (err, req, res, next) => {
    console.log("ERROR STATUS:", err.statusCode); // 👈 debug
    console.log("ERROR MESSAGE:", err.message);
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
        error: err.error || "Internal server error"
    });
}

export const sendError = (message, err, status) => {
    console.log("message", message);
    console.log("error", err);
    const error = new Error(message);
    error.error = err;
    error.statusCode = status
    return error;
}