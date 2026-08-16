import { Worker } from "bullmq";
import connectDB from "../../config/db";
import { connection } from "./queue";
import { MailLogModel } from "../../models/mail.model";
import { sendEmail } from "../mail/sendMail";
import dotenv from "dotenv";

dotenv.config();

// Connect to Database
connectDB();

const worker = new Worker(
  "mail_queue",
  async (job) => {
    // Send the Email Job
    await job.updateProgress("processing");
    const data = await sendEmail(job.data);

    if (data?.status === 200) {
      return data;
    }

    if (data?.status === 400) {
      throw new Error(data?.message || "Error in sending mail");
    }
  },
  { 
    connection: connection as any,
    stalledInterval: 300000 // Check for stalled jobs every 5 minutes (reduces command usage)
  }
);

worker.on("completed", async (job, data) => {
  await MailLogModel.updateOne(
    { _id: job?.data?.logId },
    { status: "sent", sentAt: new Date(), providerMessageId: data?.messageId }
  );
  console.log(`Job ${job.id} completed successfully`);
});

worker.on("failed", async (job, err) => {
  const attempts = job?.opts?.attempts ?? 1;
  const attemptsMade = (job?.attemptsMade ?? 0) + 1;
  const message = err instanceof Error ? err.message : "Error in processing job";

  await MailLogModel.updateOne(
    { _id: job?.data?.logId },
    { status: "failed", errorMessage: message, retryCount: attemptsMade >= attempts ? attemptsMade : attemptsMade - 1 }
  );
  console.error(`Job ${job?.id} failed: ${message}`);
});

worker.on("error", async (err) => {
  console.error(`Worker encountered an error: ${err.message}`);
});

worker.on("progress", async (job, progress) => {
  await MailLogModel.updateOne(
    { _id: job.data.logId },
    { status: progress as any }
  );
});

console.log("Mail Queue Worker started running...");
