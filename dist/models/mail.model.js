"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailLogModel = void 0;
const mongoose_1 = require("mongoose");
const MailLogSchema = new mongoose_1.Schema({
    recipientEmail: {
        type: String,
        required: true,
    },
    subject: {
        type: String,
        required: true,
    },
    templateName: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ["queued", "processing", "sent", "failed"],
        default: "queued",
    },
    retryCount: {
        type: Number,
        default: 0,
    },
    providerMessageId: {
        type: String,
    },
    errorMessage: {
        type: String,
    },
    metadata: {
        type: Map,
        of: mongoose_1.Schema.Types.Mixed,
    },
    sentAt: {
        type: Date,
    },
}, {
    timestamps: true,
});
exports.MailLogModel = (0, mongoose_1.model)("MailLog", MailLogSchema);
