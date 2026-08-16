"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mail_controller_1 = require("../controllers/mail.controller");
const email_template_controller_1 = require("../controllers/email_template.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Apply api-key security middleware to all endpoints
router.use(auth_1.authenticateApiKey);
router.post("/", mail_controller_1.sendEmailHandler);
router.post("/template", email_template_controller_1.uploadEmailTemplateHandler);
router.delete("/template", email_template_controller_1.deleteEmailTemplateHandler);
router.post("/template/:id", email_template_controller_1.updateEmailTemplateHandler);
exports.default = router;
