"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bullmq_1 = require("bullmq");
const db_1 = __importDefault(require("../../config/db"));
const queue_1 = require("./queue");
const mail_model_1 = require("../../models/mail.model");
const sendMail_1 = require("../mail/sendMail");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Connect to Database
(0, db_1.default)();
const worker = new bullmq_1.Worker("mail_queue", async (job) => {
    // Send the Email Job
    await job.updateProgress("processing");
    const data = await (0, sendMail_1.sendEmail)(job.data);
    if (data?.status === 200) {
        return data;
    }
    if (data?.status === 400) {
        throw new Error(data?.message || "Error in sending mail");
    }
}, { connection: queue_1.connection });
worker.on("completed", async (job, data) => {
    await mail_model_1.MailLogModel.updateOne({ _id: job?.data?.logId }, { status: "sent", sentAt: new Date(), providerMessageId: data?.messageId });
    console.log(`Job ${job.id} completed successfully`);
});
worker.on("failed", async (job, err) => {
    const attempts = job?.opts?.attempts ?? 1;
    const attemptsMade = (job?.attemptsMade ?? 0) + 1;
    const message = err instanceof Error ? err.message : "Error in processing job";
    await mail_model_1.MailLogModel.updateOne({ _id: job?.data?.logId }, { status: "failed", errorMessage: message, retryCount: attemptsMade >= attempts ? attemptsMade : attemptsMade - 1 });
    console.error(`Job ${job?.id} failed: ${message}`);
});
worker.on("error", async (err) => {
    console.error(`Worker encountered an error: ${err.message}`);
});
worker.on("progress", async (job, progress) => {
    await mail_model_1.MailLogModel.updateOne({ _id: job.data.logId }, { status: progress });
});
console.log("Mail Queue Worker started running...");
