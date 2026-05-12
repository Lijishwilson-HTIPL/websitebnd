import express from "express";
import { createLead } from "../controllers/leadController.js";
import { getCRMStats } from "../utils/dashboardUtils.js";
import { getDashboardHTML } from "../utils/dashboardTemplate.js";
import emailService from "../utils/emailService.js";
import logger from "../utils/logger.js";

const router = express.Router();

// Health check
router.get("/", (req, res) => {
  res.send("Vtiger API Backend Running ✅");
});

// Create Lead API
router.post("/create-lead", createLead);

// Diagnostic Email Route
router.get("/test-email", async (req, res) => {
  const testEmail = process.env.NOTIFICATION_EMAIL;
  if (!testEmail) {
    return res.status(400).json({ success: false, error: "NOTIFICATION_EMAIL not set in .env" });
  }

  logger.info({ to: testEmail }, "🧪 Triggering test email notification...");

  const result = await emailService.sendLeadNotificationEmail(testEmail, {
    firstName: "Test",
    lastName: "User",
    email: "test@example.com",
    phone: "1234567890",
    orgType: "Diagnostic Test",
    interest: "System Verification"
  });

  if (result.success) {
    res.json({ success: true, message: `Test email sent successfully to ${testEmail}. Please check your inbox and spam folder.` });
  } else {
    res.status(500).json({ success: false, error: "Failed to send test email. Check server logs for details.", detail: result.error });
  }
});

export default router;