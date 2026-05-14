import fetch from "node-fetch";
import logger from "../utils/logger.js";

const FRAPPE_URL = () => process.env.FRAPPE_URL;
const authHeader = () => {
  const key = process.env.FRAPPE_API_KEY;
  const secret = process.env.FRAPPE_API_SECRET;
  return key && secret ? { Authorization: `token ${key}:${secret}` } : {};
};

const stripHtml = (html = "") =>
  String(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

export const getJobRoles = async (req, res) => {
  try {
    const filters = encodeURIComponent(
      JSON.stringify([
        ["status", "=", "Open"],
        ["publish", "=", 1],
      ])
    );
    const fields = encodeURIComponent(
      JSON.stringify([
        "name",
        "job_title",
        "description",
        "designation",
        "department",
        "employment_type",
        "location",
        "lower_range",
        "upper_range",
        "currency",
        "publish_salary_range",
      ])
    );

    const url = `${FRAPPE_URL()}/api/resource/Job Opening?filters=${filters}&fields=${fields}&limit_page_length=0&order_by=creation asc`;

    const upstream = await fetch(url, { headers: { ...authHeader() } });
    const data = await upstream.json();

    if (!upstream.ok) {
      logger.warn({ status: upstream.status, data }, "Frappe Job Opening fetch error");
      return res.json({ success: true, data: [] });
    }

    const roles = (data.data || []).map((r) => {
      const tags = [r.department, r.designation, r.employment_type].filter(Boolean);
      return {
        id: r.name,
        title: r.job_title || r.name,
        type: r.employment_type || "Full-time",
        location: r.location || "Remote",
        description: stripHtml(r.description) || "",
        descriptionHtml: r.description || "",
        tags,
        lower_range: r.publish_salary_range ? (r.lower_range || null) : null,
        upper_range: r.publish_salary_range ? (r.upper_range || null) : null,
        currency: r.publish_salary_range ? (r.currency || null) : null,
      };
    });

    res.json({ success: true, data: roles });
  } catch (error) {
    logger.error({ err: error.message }, "Failed to fetch job openings from Frappe");
    res.json({ success: true, data: [] });
  }
};
