import express from "express";
import { renderSchedulePage, submitBooking, getAvailableSlots, getTokenInfo } from "../controllers/scheduleController.js";

const router = express.Router();

// GET /schedule - Deprecated: Serves HTML, now redirects to Frontend
router.get("/schedule", (req, res) => {
  const token = req.query.t;
  const frontendUrl = `http://localhost:3000/schedule${token ? `?t=${token}` : ''}`;
  res.redirect(301, frontendUrl);
});

// POST /api/schedule/book
router.post("/api/schedule/book", submitBooking);

// GET /api/schedule/available
router.get("/api/schedule/available", getAvailableSlots);

// GET /api/schedule/token-info
router.get("/api/schedule/token-info", getTokenInfo);

export default router;