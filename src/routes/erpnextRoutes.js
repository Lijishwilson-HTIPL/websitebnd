import express from "express";
import fetch from "node-fetch";
import FormData from "form-data";
import multer from "multer";
import logger from "../utils/logger.js";
import emailService from "../utils/emailService.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const FRAPPE_URL = () => process.env.FRAPPE_URL;
const authHeader = () => {
  const key = process.env.FRAPPE_API_KEY;
  const secret = process.env.FRAPPE_API_SECRET;
  return key && secret ? { Authorization: `token ${key}:${secret}` } : {};
};

// Proxy: file upload
router.post("/erpnext/upload-file", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "No file provided" });

    const form = new FormData();
    form.append("file", req.file.buffer, { filename: req.file.originalname, contentType: req.file.mimetype });
    form.append("is_private", "0");

    const upstream = await fetch(`${FRAPPE_URL()}/api/method/upload_file`, {
      method: "POST",
      headers: { ...authHeader(), ...form.getHeaders() },
      body: form,
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      logger.warn({ status: upstream.status, data }, "ERPNext upload_file error");
      return res.status(upstream.status).json({ success: false, message: JSON.stringify(data) });
    }

    res.json(data);
  } catch (err) {
    logger.error({ err: err.message, code: err.cause?.code }, "ERPNext upload proxy error");
    res.status(502).json({ success: false, message: err.message, code: err.cause?.code });
  }
});

// Proxy: submit career inquiry, then attach resume file to the created document
router.post("/erpnext/career-inquiry", express.json(), async (req, res) => {
  try {
    const { resume_file_url, resume_file_name, ...inquiryBody } = req.body;

    // Step 1: Submit the career inquiry
    const upstream = await fetch(
      `${FRAPPE_URL()}/api/method/erpnext.setup.doctype.career_inquiry.career_inquiry.submit_career_inquiry`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify(inquiryBody),
      }
    );

    const data = await upstream.json();
    if (!upstream.ok) {
      logger.warn({ status: upstream.status, data }, "ERPNext submit_career_inquiry error");
      return res.status(upstream.status).json({ success: false, message: JSON.stringify(data) });
    }

    const docName = data?.message?.name;

    // Step 2: If a file was uploaded, attach it to the created document
    if (docName && resume_file_url) {
      try {
        const attachRes = await fetch(`${FRAPPE_URL()}/api/resource/File`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeader() },
          body: JSON.stringify({
            file_url: resume_file_url,
            file_name: resume_file_name || resume_file_url.split("/").pop(),
            attached_to_doctype: "Career Inquiry",
            attached_to_name: docName,
            attached_to_field: "resume_link",
            is_private: 0,
          }),
        });

        if (!attachRes.ok) {
          const attachErr = await attachRes.json().catch(() => ({}));
          logger.warn({ attachErr }, "ERPNext file attach failed (non-fatal)");
        } else {
          logger.info({ docName, resume_file_url }, "Resume attached to career inquiry");
        }
      } catch (attachErr) {
        logger.warn({ err: attachErr.message }, "ERPNext file attach error (non-fatal)");
      }
    }

    // Step 3: Send internal notification email with the applicant summary
    if (process.env.NOTIFICATION_EMAIL) {
      try {
        const b = inquiryBody || {};
        const fullName = `${b.first_name || ""} ${b.last_name || ""}`.trim() || "(unnamed)";
        const role = b.role_applied_for || b.role_applying_for || b.role_title || "—";
        const phone = b.phone_number || b.mobile_number || "—";
        const email = b.email || b.business_email || "—";
        const yearsExp = b.years_of_experience || "—";
        const linkedin = b.linkedin_profile_url || b.linkedin_url || "";
        const portfolio = b.portfolio_site || b.portfolio_link || "";
        const hearRaw = b.how_did_you_hear || "—";
        const hear = hearRaw === "Other" && b.other_source ? `Other: ${b.other_source}` : hearRaw;
        const aboutApplicant = b.tell_us_about_yourself || b.cover_letter || b.challenge_or_initiative || "—";
        const resumeUrl = resume_file_url ? `${FRAPPE_URL() || ""}${resume_file_url}` : "";
        const resumeName = resume_file_name || (resume_file_url ? resume_file_url.split("/").pop() : "");

        const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
          "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        }[c]));

        const row = (label, valueHtml) =>
          `<tr><td style="padding:6px 12px 6px 0;font-weight:bold;vertical-align:top;white-space:nowrap;">${label}</td><td style="padding:6px 0;">${valueHtml}</td></tr>`;

        const html = `
          <div style="font-family:Arial,sans-serif;color:#333;line-height:1.5;">
            <p>Hi Team,</p>
            <p>A new career application has been submitted through the website.</p>
            <h3 style="color:#0a66c2;border-bottom:1px solid #ddd;padding-bottom:4px;">Applicant Summary</h3>
            <table cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
              ${row("Reference:", esc(docName || "—"))}
              ${row("Name:", esc(fullName))}
              ${row("Email:", email !== "—" ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : "—")}
              ${row("Phone:", esc(phone))}
              ${row("Role applied for:", esc(role))}
              ${row("Years of experience:", esc(yearsExp))}
              ${row("LinkedIn:", linkedin ? `<a href="${esc(linkedin)}">${esc(linkedin)}</a>` : "—")}
              ${row("Portfolio:", portfolio ? `<a href="${esc(portfolio)}">${esc(portfolio)}</a>` : "—")}
              ${row("How did they hear:", esc(hear))}
              ${row("Resume:", resumeUrl ? `<a href="${esc(resumeUrl)}">${esc(resumeName)}</a>` : "—")}
            </table>
            <h3 style="color:#0a66c2;border-bottom:1px solid #ddd;padding-bottom:4px;margin-top:18px;">About the applicant</h3>
            <p style="background:#f5f7fa;padding:10px;border-radius:4px;white-space:pre-wrap;">${esc(aboutApplicant)}</p>
            <p style="color:#888;font-size:12px;margin-top:18px;"><strong>Automated Career Application Notification</strong></p>
          </div>
        `;

        await emailService.sendEmail({
          to: process.env.NOTIFICATION_EMAIL,
          subject: `New Career Application: ${fullName} — ${role}`,
          html,
        });
      } catch (mailErr) {
        logger.warn({ err: mailErr.message }, "Career application notification email failed (non-fatal)");
      }
    }

    res.json(data);
  } catch (err) {
    logger.error({ err: err.message }, "ERPNext career inquiry proxy error");
    res.status(502).json({ success: false, message: err.message });
  }
});

// Proxy: create a Job Applicant linked to a Job Opening
router.post("/erpnext/job-applicant", express.json(), async (req, res) => {
  try {
    const {
      applicant_name,
      email_id,
      phone_number,
      country,
      cover_letter,
      job_title,              // Job Opening name (e.g. HR-OPP-2026-00001)
      resume_attachment,      // file_url returned by /erpnext/upload-file
      resume_file_name,
      source,                 // optional: "Website Listing"
      source_name,            // optional
      // Native HRMS Career Inquiry fields (job_applicant.json — corporaterulers fork)
      role_applying_for,      // Data: role title the applicant is applying for
      years_of_experience,    // Data: years of relevant experience
      linkedin_profile_url,   // Data/URL: LinkedIn profile
      portfolio_site,         // Data/URL: portfolio or personal site
      how_did_you_hear,       // Select: referral source
      other_source,           // Small Text: filled when how_did_you_hear == "Other"
      custom_fields = {},     // pass-through for any remaining custom fields
    } = req.body;

    if (!applicant_name || !email_id || !job_title) {
      return res.status(400).json({
        success: false,
        message: "applicant_name, email_id and job_title are required",
      });
    }

    // Look up the Job Opening to copy its Designation (must be a Link to existing Designation)
    let designation;
    try {
      const openingRes = await fetch(
        `${FRAPPE_URL()}/api/resource/Job Opening/${encodeURIComponent(job_title)}?fields=["designation"]`,
        { headers: { ...authHeader() } }
      );
      if (openingRes.ok) {
        const openingData = await openingRes.json();
        designation = openingData?.data?.designation || undefined;
      }
    } catch (lookupErr) {
      logger.warn({ err: lookupErr.message }, "Job Opening lookup failed (non-fatal)");
    }

    const payload = {
      applicant_name,
      email_id,
      phone_number,
      country,
      cover_letter,
      job_title,
      ...(designation ? { designation } : {}),
      resume_attachment,
      status: "Open",
      source: source || "Website Listing",
      source_name,
      // Career Inquiry section — native fields in updated job_applicant.json
      role_applying_for,
      years_of_experience,
      linkedin_profile_url,
      portfolio_site,
      how_did_you_hear,
      other_source,
      ...custom_fields,
    };

    const upstream = await fetch(`${FRAPPE_URL()}/api/resource/Job Applicant`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeader() },
      body: JSON.stringify(payload),
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      logger.warn({ status: upstream.status, data }, "Frappe Job Applicant create error");
      return res.status(upstream.status).json({ success: false, message: JSON.stringify(data) });
    }

    const docName = data?.data?.name;

    // Attach resume file metadata to the doc so it's visible under "Attachments"
    if (docName && resume_attachment) {
      try {
        await fetch(`${FRAPPE_URL()}/api/resource/File`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeader() },
          body: JSON.stringify({
            file_url: resume_attachment,
            file_name: resume_file_name || resume_attachment.split("/").pop(),
            attached_to_doctype: "Job Applicant",
            attached_to_name: docName,
            attached_to_field: "resume_attachment",
            is_private: 0,
          }),
        });
      } catch (attachErr) {
        logger.warn({ err: attachErr.message }, "Job Applicant file attach error (non-fatal)");
      }
    }

    // Mirror to Career Inquiry for unified tracking in Frappe
    try {
      const nameParts = applicant_name.trim().split(/\s+/);
      const first_name = nameParts[0] || applicant_name;
      const last_name = nameParts.slice(1).join(" ") || "-";

      const ciPayload = {
        first_name,
        last_name,
        email: email_id,
        phone_number: phone_number || "",
        role_applying_for: role_applying_for || job_title,
        years_of_experience: years_of_experience || "0",
        linkedin_profile_url: linkedin_profile_url || "",
        tell_us_about_yourself: cover_letter || "",
        resume_link: resume_attachment || undefined,
        portfolio_site: portfolio_site || undefined,
        how_did_you_hear: how_did_you_hear || undefined,
        other_source: other_source || undefined,
        job_applicant_ref: docName,
      };

      const ciRes = await fetch(
        `${FRAPPE_URL()}/api/method/erpnext.setup.doctype.career_inquiry.career_inquiry.submit_career_inquiry`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeader() },
          body: JSON.stringify(ciPayload),
        }
      );

      if (!ciRes.ok) {
        const ciErr = await ciRes.json().catch(() => ({}));
        logger.warn({ ciErr }, "Career Inquiry mirror failed (non-fatal)");
      } else {
        const ciData = await ciRes.json();
        logger.info({ docName, ciName: ciData?.message?.name }, "Career Inquiry mirrored for Job Applicant");
      }
    } catch (ciErr) {
      logger.warn({ err: ciErr.message }, "Career Inquiry mirror error (non-fatal)");
    }

    res.json({
      success: true,
      message: {
        name: docName,
        job_opening_id: job_title,
      },
    });
  } catch (err) {
    logger.error({ err: err.message }, "Job Applicant proxy error");
    res.status(502).json({ success: false, message: err.message });
  }
});

export default router;
