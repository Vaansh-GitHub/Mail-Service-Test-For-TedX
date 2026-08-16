import type { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/controllerHelpers";

export function authenticateApiKey(req: Request, res: Response, next: NextFunction) {
  const configuredApiKey = process.env.MAIL_SERVICE_API_KEY;

  // If no API key is configured, log warning and bypass check for ease of development
  if (!configuredApiKey) {
    console.warn("WARNING: MAIL_SERVICE_API_KEY is not set. Mail service is unprotected.");
    return next();
  }

  const apiKeyHeader = req.headers["x-api-key"];

  if (!apiKeyHeader || apiKeyHeader !== configuredApiKey) {
    return sendError(res, 401, "Unauthorized: Invalid or missing API key");
  }

  next();
}
