"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmailHandler = sendEmailHandler;
const controllerHelpers_1 = require("../utils/controllerHelpers");
const mail_model_1 = require("../models/mail.model");
const queue_1 = require("../services/redis_queue/queue");
async function sendEmailHandler(req, res) {
    try {
        const job = req.body;
        const logData = {
            recipientEmail: job.recipientEmail,
            subject: job.subject,
            templateName: job.templateName,
            status: "queued",
        };
        if (job.metadata !== undefined) {
            logData.metadata = job.metadata;
        }
        const mailLog = await mail_model_1.MailLogModel.create(logData);
        const emailJob = await queue_1.myQueue.add("SEND_EMAIL", { ...job, logId: mailLog._id }, {
            attempts: 5,
            backoff: {
                type: "exponential",
                delay: 5000,
            },
        });
        return (0, controllerHelpers_1.sendSuccess)(res, 200, "Email job enqueued successfully", { jobId: emailJob.id });
    }
    catch (err) {
        console.error(err);
        return (0, controllerHelpers_1.sendError)(res, 500, "Internal Server Error");
    }
}
