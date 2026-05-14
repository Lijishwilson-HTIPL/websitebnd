const ADMIN_USER = process.env.ADMIN_USERNAME || "Admin";
const ADMIN_PASS = process.env.ADMIN_PASSWORD || "Admin123";

// Simple in-memory session store
const sessions = new Map();

export const createSession = (res) => {
  const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
  sessions.set(token, { createdAt: Date.now() });
  res.cookie("admin_session", token, {
    httpOnly: true,
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
    sameSite: "lax",
  });
  return token;
};

export const destroySession = (req, res) => {
  const token = req.cookies?.admin_session;
  if (token) sessions.delete(token);
  res.clearCookie("admin_session");
};

export const requireAdmin = (req, res, next) => {
  const token = req.cookies?.admin_session;
  if (token && sessions.has(token)) return next();
  res.redirect(`${process.env.BASE_PATH || ""}/login`);
};

export const validateCredentials = (username, password) =>
  username === ADMIN_USER && password === ADMIN_PASS;
