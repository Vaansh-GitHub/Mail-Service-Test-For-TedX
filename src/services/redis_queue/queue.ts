import { Queue } from "bullmq";
import dotenv from "dotenv";
dotenv.config();

export const connection = process.env.REDIS_URL || {
  host: process.env.REDIS_HOST || "localhost",
  port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379,
  password: process.env.REDIS_PASSWORD || undefined,
};

export const myQueue = new Queue("mail_queue", { connection: connection as any });
