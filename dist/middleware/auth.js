"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateApiKey = authenticateApiKey;
const controllerHelpers_1 = require("../utils/controllerHelpers");
function authenticateApiKey(req, res, next) {
    const configuredApiKey = process.env.MAIL_SERVICE_API_KEY;
    // If no API key is configured, log warning and bypass check for ease of development
    if (!configuredApiKey) {
        console.warn("WARNING: MAIL_SERVICE_API_KEY is not set. Mail service is unprotected.");
        return next();
    }
    const apiKeyHeader = req.headers["x-api-key"];
    if (!apiKeyHeader || apiKeyHeader !== configuredApiKey) {
        return (0, controllerHelpers_1.sendError)(res, 401, "Unauthorized: Invalid or missing API key");
    }
    next();
}
