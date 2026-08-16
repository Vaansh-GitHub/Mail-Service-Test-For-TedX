"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const db_1 = __importDefault(require("./config/db"));
const api_1 = require("@bull-board/api");
const bullMQAdapter_1 = require("@bull-board/api/bullMQAdapter");
const express_2 = require("@bull-board/express");
const queue_1 = require("./services/redis_queue/queue");
const mail_routes_1 = __importDefault(require("./routes/mail.routes"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
// Connect to MongoDB
(0, db_1.default)();
// Initialize BullMQ Worker (Runs worker in the same process for simplified hosting)
require("./services/redis_queue/worker");
// Middleware
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Setup Bull-Board dashboard for queue monitoring
const serverAdapter = new express_2.ExpressAdapter();
serverAdapter.setBasePath("/admin/queues");
(0, api_1.createBullBoard)({
    queues: [new bullMQAdapter_1.BullMQAdapter(queue_1.myQueue)],
    serverAdapter: serverAdapter,
});
// Register routers
app.use("/email", mail_routes_1.default);
app.use("/admin/queues", serverAdapter.getRouter());
// Simple health check endpoint
app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "mail-service" });
});
app.listen(PORT, () => {
    console.log(`Mailing service is running on http://localhost:${PORT}`);
    console.log(`Bull Queue Dashboard is accessible at http://localhost:${PORT}/admin/queues`);
});
