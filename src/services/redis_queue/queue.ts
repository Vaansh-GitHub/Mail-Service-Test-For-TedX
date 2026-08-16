import { Queue } from "bullmq";
import dotenv from "dotenv";
dotenv.config();

export const connection = (() => {
  if (process.env.REDIS_URL) {
    try {
      const parsed = new URL(process.env.REDIS_URL);
      return {
        host: parsed.hostname,
        port: parsed.port ? parseInt(parsed.port) : 6379,
        username: parsed.username || undefined,
        password: parsed.password || undefined,
        tls: parsed.protocol === "rediss:" ? {} : {}, // Upstash requires SSL, pass empty object for TLS
      };
    } catch (e) {
      console.error("Failed to parse REDIS_URL:", e);
    }
  }
  return {
    host: process.env.REDIS_HOST || "localhost",
    port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379,
    password: process.env.REDIS_PASSWORD || undefined,
  };
})();

export const myQueue = new Queue("mail_queue", { connection: connection as any });
