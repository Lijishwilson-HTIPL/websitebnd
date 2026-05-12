import { config } from "./config/env.js";
import express from "express";
import { cors } from "./middleware/index.js";
import logger from "./utils/logger.js";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import leadRoutes from "./routes/leadRoutes.js";
import scheduleRoutes from "./routes/scheduleRoutes.js";
import jobRolesRoutes from "./routes/jobRolesRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import erpnextRoutes from "./routes/erpnextRoutes.js";
import { initDatabase } from "./config/database.js";

// Setup directory paths
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize express app
const app = express();

// Apply middleware
app.use(cors({
  origin: config.cors.origin,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Global Request Logger
app.use((req, res, next) => {
  if (req.url !== '/health' && req.url !== '/dashboard') {
    logger.info({ method: req.method, url: req.url, body: req.body }, `🌐 Incoming Request: ${req.method} ${req.url}`);
  }
  next();
});

// Apply routes
app.use("/", adminRoutes);
app.use("/", erpnextRoutes);
app.use("/", leadRoutes);
app.use("/", scheduleRoutes);
app.use("/", jobRolesRoutes);

// Health check endpoint (also handled in routes)
app.get("/health", (req, res) => {
  res.send("Vtiger API Backend Running ✅");
});

// Init Database and Start server
const startServer = async () => {
  try {
    await initDatabase();
    const PORT = config.server.port;
    app.listen(PORT, () => {
      logger.info(`🚀 Hephzibah Technologies CRM Server is LIVE on http://localhost:${PORT}`);
      console.log(`[STABILITY] Keep-alive active. Port: ${PORT}`);
    });
  } catch (error) {
    logger.error({ err: error.message }, "❌ Failed to start server");
    process.exit(1);
  }
};

startServer();

// Explicit handle for unhandled rejections to prevent silent exits
process.on('unhandledRejection', (reason, promise) => {
  logger.error({ reason, promise }, '💥 Unhandled Rejection');
});

// Optional: Remove unnecessary heartbeat that does nothing
// setInterval(() => {}, 1000 * 60 * 60); // 1 hour tick - removed as it serves no purpose