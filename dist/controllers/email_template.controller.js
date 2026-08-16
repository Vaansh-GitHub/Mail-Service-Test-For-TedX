"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadEmailTemplateHandler = uploadEmailTemplateHandler;
exports.updateEmailTemplateHandler = updateEmailTemplateHandler;
exports.deleteEmailTemplateHandler = deleteEmailTemplateHandler;
const email_template_model_1 = require("../models/email_template.model");
const controllerHelpers_1 = require("../utils/controllerHelpers");
async function uploadEmailTemplateHandler(req, res) {
    const body = req.body;
    if (!body?.name || !body?.subject || !body?.htmlBody) {
        return (0, controllerHelpers_1.sendError)(res, 400, "Missing required template data");
    }
    try {
        const template = await email_template_model_1.EmailTemplateModel.create({
            name: body.name,
            subject: body.subject,
            htmlBody: body.htmlBody,
            isActive: body.isActive ?? false,
        });
        return (0, controllerHelpers_1.sendSuccess)(res, 201, "Email template created successfully", template);
    }
    catch (err) {
        if (err instanceof Error) {
            return (0, controllerHelpers_1.sendError)(res, 500, err.message);
        }
        return (0, controllerHelpers_1.sendError)(res, 500, "Unknown Error");
    }
}
async function updateEmailTemplateHandler(req, res) {
    const templateName = req.params.id;
    const body = req.body;
    if (!templateName) {
        return (0, controllerHelpers_1.sendError)(res, 400, "No template name provided");
    }
    if (!body || Object.keys(body).length === 0) {
        return (0, controllerHelpers_1.sendError)(res, 400, "No update data provided");
    }
    try {
        const template = await email_template_model_1.EmailTemplateModel.findOneAndUpdate({ name: templateName }, body, { new: true, runValidators: true });
        if (!template) {
            return (0, controllerHelpers_1.sendError)(res, 404, "Email template not found");
        }
        return (0, controllerHelpers_1.sendSuccess)(res, 200, "Email template updated successfully", template);
    }
    catch (err) {
        if (err instanceof Error) {
            return (0, controllerHelpers_1.sendError)(res, 500, err.message);
        }
        return (0, controllerHelpers_1.sendError)(res, 500, "Unknown Error");
    }
}
async function deleteEmailTemplateHandler(req, res) {
    const templateName = req.body?.name;
    if (!templateName) {
        return (0, controllerHelpers_1.sendError)(res, 400, "No template name provided");
    }
    try {
        const result = await email_template_model_1.EmailTemplateModel.deleteOne({ name: templateName });
        if (result.deletedCount === 0) {
            return (0, controllerHelpers_1.sendError)(res, 404, "Email template not found");
        }
        return (0, controllerHelpers_1.sendSuccess)(res, 200, "Email template deleted successfully", {
            deletedCount: result.deletedCount,
        });
    }
    catch (err) {
        if (err instanceof Error) {
            return (0, controllerHelpers_1.sendError)(res, 500, err.message);
        }
        return (0, controllerHelpers_1.sendError)(res, 500, "Unknown Error");
    }
}
