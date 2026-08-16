import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db";
import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { ExpressAdapter } from "@bull-board/express";
import { myQueue } from "./services/redis_queue/queue";
import mailRouter from "./routes/mail.routes";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Connect to MongoDB
connectDB();

// Initialize BullMQ Worker (Runs worker in the same process for simplified hosting)
import "./services/redis_queue/worker";

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup Bull-Board dashboard for queue monitoring
const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/admin/queues");
createBullBoard({
  queues: [new BullMQAdapter(myQueue)],
  serverAdapter: serverAdapter,
});

// Register routers
app.use("/email", mailRouter);
app.use("/admin/queues", serverAdapter.getRouter());

// Simple health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "mail-service" });
});

app.listen(PORT, () => {
  console.log(`Mailing service is running on http://localhost:${PORT}`);
  console.log(`Bull Queue Dashboard is accessible at http://localhost:${PORT}/admin/queues`);
});
