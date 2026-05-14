import express from "express";
import db from "../config/database.js";
import { requireAdmin, validateCredentials, createSession, destroySession } from "../middleware/adminAuth.js";
import { getCRMStats } from "../utils/dashboardUtils.js";
import { getDashboardHTML, getPositionsHTML, getAddRoleHTML } from "../utils/dashboardTemplate.js";

const router = express.Router();
const BASE = process.env.BASE_PATH || "";

// ── Login ──────────────────────────────────────────────────────────────────────
router.get("/login", (req, res) => {
  const error = req.query.error ? "Invalid credentials. Please try again." : "";
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin Login | Hephzibah Technologies</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Outfit', sans-serif; }
    html, body { min-height: 100vh; background: #f1f5f9; }
    body { display: flex; }

    .left-panel {
      width: 420px; min-height: 100vh; background: #0ea5e9;
      display: flex; flex-direction: column; justify-content: space-between;
      padding: 48px 44px; position: relative; overflow: hidden;
    }
    .left-panel::before {
      content: ''; position: absolute; top: -80px; right: -80px;
      width: 280px; height: 280px; border-radius: 50%;
      background: rgba(255,255,255,.08);
    }
    .left-panel::after {
      content: ''; position: absolute; bottom: -60px; left: -60px;
      width: 220px; height: 220px; border-radius: 50%;
      background: rgba(255,255,255,.06);
    }
    .brand { display: flex; align-items: center; gap: 12px; position: relative; z-index: 1; }
    .brand-badge { width: 38px; height: 38px; background: white; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 12px; color: #0ea5e9; }
    .brand-name { font-size: 15px; font-weight: 800; color: white; }
    .brand-sub { font-size: 10px; color: rgba(255,255,255,.6); font-weight: 500; }
    .left-hero { position: relative; z-index: 1; }
    .left-hero h2 { font-size: 30px; font-weight: 900; color: white; line-height: 1.2; margin-bottom: 14px; }
    .left-hero p { font-size: 13px; color: rgba(255,255,255,.7); font-weight: 500; line-height: 1.6; }
    .left-stats { display: flex; gap: 24px; position: relative; z-index: 1; }
    .stat-pill { background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.2); border-radius: 14px; padding: 14px 18px; }
    .stat-pill strong { display: block; font-size: 20px; font-weight: 900; color: white; }
    .stat-pill span { font-size: 10px; color: rgba(255,255,255,.6); font-weight: 600; text-transform: uppercase; letter-spacing: .06em; }

    .right-panel {
      flex: 1; display: flex; align-items: center; justify-content: center; padding: 40px;
    }
    .login-box { width: 100%; max-width: 380px; }
    .login-title { font-size: 22px; font-weight: 900; color: #0f172a; margin-bottom: 4px; }
    .login-sub { font-size: 13px; color: #94a3b8; font-weight: 500; margin-bottom: 32px; }
    .error-box { background: #fff1f2; border: 1px solid #fecdd3; border-radius: 12px; padding: 12px 16px; font-size: 12px; font-weight: 600; color: #dc2626; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
    .form-group { margin-bottom: 18px; }
    .form-label { display: block; font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: .1em; color: #94a3b8; margin-bottom: 8px; }
    .form-input { width: 100%; background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 11px 16px; font-size: 14px; color: #0f172a; outline: none; transition: border-color .15s, box-shadow .15s; font-family: 'Outfit', sans-serif; }
    .form-input:focus { border-color: #0ea5e9; box-shadow: 0 0 0 3px rgba(14,165,233,.1); }
    .form-input::placeholder { color: #cbd5e1; }
    .btn-login { width: 100%; background: #0ea5e9; color: white; border: none; border-radius: 12px; padding: 13px; font-size: 14px; font-weight: 800; cursor: pointer; transition: background .15s, transform .1s; font-family: 'Outfit', sans-serif; margin-top: 8px; letter-spacing: .02em; }
    .btn-login:hover { background: #0284c7; }
    .btn-login:active { transform: scale(.99); }
    .login-footer { text-align: center; margin-top: 24px; font-size: 11px; color: #cbd5e1; font-weight: 500; }
  </style>
</head>
<body>
  <!-- Left decorative panel -->
  <div class="left-panel">
    <div class="brand">
      <div class="brand-badge">HT</div>
      <div>
        <div class="brand-name">Hephzibah Technologies</div>
        <div class="brand-sub">Admin Portal</div>
      </div>
    </div>
    <div class="left-hero">
      <h2>Welcome back, Admin.</h2>
      <p>Sign in to access the CRM dashboard, manage open positions, and monitor lead activity in real time.</p>
    </div>
    <div class="left-stats">
      <div class="stat-pill"><strong>CRM</strong><span>Analytics</span></div>
      <div class="stat-pill"><strong>Jobs</strong><span>Positions</span></div>
      <div class="stat-pill"><strong>Live</strong><span>Activity</span></div>
    </div>
  </div>

  <!-- Right login panel -->
  <div class="right-panel">
    <div class="login-box">
      <h1 class="login-title">Sign In</h1>
      <p class="login-sub">Enter your credentials to continue.</p>

      ${error ? `<div class="error-box"><svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>${error}</div>` : ""}

      <form method="POST" action="${BASE}/login">
        <div class="form-group">
          <label class="form-label">Username</label>
          <input name="username" type="text" required autocomplete="username" class="form-input" placeholder="Admin" />
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input name="password" type="password" required autocomplete="current-password" class="form-input" placeholder="••••••••" />
        </div>
        <button type="submit" class="btn-login">Sign In →</button>
      </form>
      <div class="login-footer">Hephzibah Technologies © ${new Date().getFullYear()}</div>
    </div>
  </div>
</body>
</html>`);
});

router.post("/login", express.urlencoded({ extended: false }), (req, res) => {
  const { username, password } = req.body;
  if (validateCredentials(username, password)) {
    createSession(res);
    return res.redirect(`${BASE}/dashboard`);
  }
  res.redirect(`${BASE}/login?error=1`);
});

router.get("/logout", (req, res) => {
  destroySession(req, res);
  res.redirect(`${BASE}/login`);
});

// ── Dashboard ──────────────────────────────────────────────────────────────────
router.get("/dashboard", requireAdmin, async (req, res) => {
  const stats = getCRMStats();
  const total = stats.success + stats.failed;
  const convRate = total > 0 ? ((stats.success / total) * 100).toFixed(1) : 0;
  res.send(getDashboardHTML(stats, convRate));
});

// ── Positions page ─────────────────────────────────────────────────────────────
router.get("/admin/positions", requireAdmin, async (req, res) => {
  const [roles] = await db.query(
    "SELECT id, title, type, location, tags, is_active FROM jobroles ORDER BY created_at ASC"
  );
  res.send(getPositionsHTML(roles));
});

// ── Job CRUD ───────────────────────────────────────────────────────────────────
router.get("/admin/jobs/new", requireAdmin, (req, res) => {
  res.send(getAddRoleHTML());
});

router.post("/admin/jobs", requireAdmin, express.urlencoded({ extended: false }), async (req, res) => {
  const { title, type, location, description, tags } = req.body;
  const tagsArray = tags ? tags.split(",").map(t => t.trim()).filter(Boolean) : [];
  await db.query(
    "INSERT INTO jobroles (title, type, location, description, tags) VALUES (?, ?, ?, ?, ?)",
    [title, type, location, description, JSON.stringify(tagsArray)]
  );
  res.redirect(`${BASE}/admin/positions`);
});

router.get("/admin/jobs/:id/toggle", requireAdmin, async (req, res) => {
  await db.query("UPDATE jobroles SET is_active = NOT is_active WHERE id = ?", [req.params.id]);
  res.redirect(`${BASE}/admin/positions`);
});

router.get("/admin/jobs/:id/delete", requireAdmin, async (req, res) => {
  await db.query("DELETE FROM jobroles WHERE id = ?", [req.params.id]);
  res.redirect(`${BASE}/admin/positions`);
});

export default router;
