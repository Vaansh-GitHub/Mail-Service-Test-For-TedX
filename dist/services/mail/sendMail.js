"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = sendEmail;
const transport_1 = __importDefault(require("./transport"));
const email_template_model_1 = require("../../models/email_template.model");
async function sendEmail(job) {
    try {
        await transport_1.default.verify();
        console.log("SMTP verified");
        const data = await emailJob(job);
        if (!data) {
            throw new Error("No email data");
        }
        const info = (await transport_1.default.sendMail(data));
        if (info.rejected?.length) {
            throw new Error(info.rejected.join(", ") || "Email rejected by SMTP server");
        }
        return {
            status: 200,
            message: "Message Sent Successfully!",
            messageId: info.messageId,
        };
    }
    catch (err) {
        if (err instanceof Error) {
            console.log("Error in Sending Mail:", err.message);
            return {
                status: 400,
                message: err.message,
            };
        }
        return {
            status: 400,
            message: "Unknown error sending email",
        };
    }
}
async function emailJob(job) {
    try {
        const attachments = job.attachments?.map((value) => {
            return {
                filename: value.filename,
                href: value.url,
                contentType: value.mimeType,
            };
        });
        const template = await email_template_model_1.EmailTemplateModel.findOne({ name: job.templateName });
        if (!template) {
            throw new Error(`Email template not found: ${job.templateName}`);
        }
        const data = {
            from: process.env.MAIL_FROM,
            to: job.recipientEmail,
            subject: job.subject,
            html: template.htmlBody,
            attachments,
        };
        return data;
    }
    catch (err) {
        if (err instanceof Error) {
            console.log("Error in fetching data for mail");
            throw err;
        }
        throw new Error("Error in generating email content");
    }
}
