"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSuccess = sendSuccess;
exports.sendError = sendError;
exports.parseObjectId = parseObjectId;
const mongoose_1 = __importDefault(require("mongoose"));
function sendSuccess(res, statusCode, message, data) {
    return res.status(statusCode).json({
        success: true,
        message,
        data: data ?? null,
    });
}
function sendError(res, statusCode, message) {
    return res.status(statusCode).json({ success: false, message, data: null });
}
function parseObjectId(value) {
    if (typeof value !== "string" || !mongoose_1.default.Types.ObjectId.isValid(value)) {
        return null;
    }
    return new mongoose_1.default.Types.ObjectId(value);
}
