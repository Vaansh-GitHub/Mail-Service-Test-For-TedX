import { Router } from "express";
import { sendEmailHandler } from "../controllers/mail.controller";
import {
  deleteEmailTemplateHandler,
  updateEmailTemplateHandler,
  uploadEmailTemplateHandler,
} from "../controllers/email_template.controller";
import { authenticateApiKey } from "../middleware/auth";

const router = Router();

// Apply api-key security middleware to all endpoints
router.use(authenticateApiKey);

router.post("/", sendEmailHandler);
router.post("/template", uploadEmailTemplateHandler);
router.delete("/template", deleteEmailTemplateHandler);
router.post("/template/:id", updateEmailTemplateHandler);

export default router;
