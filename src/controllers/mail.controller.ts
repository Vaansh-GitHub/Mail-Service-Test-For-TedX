import type { Request, Response } from "express";
import { sendError, sendSuccess } from "../utils/controllerHelpers";
import type { SendEmailJob } from "../types/mail.interface";
import { MailLogModel } from "../models/mail.model";
import { myQueue } from "../services/redis_queue/queue";

export async function sendEmailHandler(req: Request, res: Response) {
  try {
    const job = req.body as SendEmailJob;

    const logData: Record<string, any> = {
      recipientEmail: job.recipientEmail,
      subject: job.subject,
      templateName: job.templateName,
      status: "queued",
    };

    if (job.metadata !== undefined) {
      logData.metadata = job.metadata;
    }

    const mailLog = await MailLogModel.create(logData);

    const emailJob = await myQueue.add(
      "SEND_EMAIL",
      { ...job, logId: mailLog._id },
      {
        attempts: 5,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
        removeOnComplete: true,
        removeOnFail: 100, // Keep last 100 failed jobs for debugging, auto-remove older ones
      }
    );

    return sendSuccess(res, 200, "Email job enqueued successfully", { jobId: emailJob.id });
  } catch (err: unknown) {
    console.error(err);
    return sendError(res, 500, "Internal Server Error");
  }
}
