import logger from "./logger.js";

const getFrappeUrl = () => process.env.FRAPPE_URL || "http://127.0.0.1:8000";
const authHeader = () => `token ${process.env.FRAPPE_API_KEY}:${process.env.FRAPPE_API_SECRET}`;

// CRM Lead Source values match form values exactly
const referralToSource = {
  "LinkedIn": "LinkedIn",
  "Google Search": "Google Search",
  "Word of Mouth / Referral": "Word of Mouth / Referral",
  "Industry Event": "Industry Event",
  "Other": "Other",
};

// Author: Lijish Wilson S - 2026-05-06
// Description: Creates an FCRM Note linked to a CRM Lead in Frappe
// Linked with <-> createLead <-> createMeetingNote

async function createNote(leadName, { title, content }) {
  const payload = {
    title: title || "Lead Note",
    content: content || "",
    reference_doctype: "CRM Lead",
    reference_docname: leadName,
  };

  const response = await fetch(`${getFrappeUrl()}/api/resource/FCRM Note`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: authHeader(),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Note creation failed (${response.status}): ${text}`);
  }

  return await response.json();
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Builds HTML note content from contact form data for storage in Frappe CRM
// Linked with <-> createLead

function buildLeadNoteFromForm(form) {
  const lines = [
    form.notes ? `<p><strong>Additional Notes:</strong><br>${form.notes}</p>` : "",
  ].filter(Boolean).join("\n");

  return {
    title: `Lead Notes — ${form.firstName || ""} ${form.lastName || ""}`.trim(),
    content: lines,
  };
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Composes and saves a follow-up email draft as a Communication record linked to a CRM Lead in Frappe
// Linked with <-> leadController

async function createEmailDraft(leadName, form) {
  const firstName = form.firstName || form.firstname || form.fname || "";
  const email = form.email || form.Email || "";
  const interest = form.interest || "your inquiry";
  const orgType = form.orgType || "";
  const organization = form.organization || form.company || "";
  const role = form.role || "";
  const message = form.message || "";
  const contactPreference = form.contactPreference || "email";

  const contextLine = [
    orgType && `As a ${orgType} organization`,
    organization && `at ${organization}`,
    role && `(${role})`,
  ].filter(Boolean).join(" ");

  const subject = `Following up on your inquiry — ${interest} | Hephzibah Technologies`;

  const content = `
<p>Hi ${firstName || "there"},</p>

<p>Thank you for reaching out to Hephzibah Technologies. We've received your message and wanted to follow up personally.</p>

${contextLine ? `<p>${contextLine}, we understand you're looking for support with <strong>${interest}</strong>. We'd love to learn more about what you're working on.</p>` : `<p>We noticed you're interested in <strong>${interest}</strong> and we'd love to learn more about what you're working on.</p>`}

${message ? `<p>You mentioned: <em>"${message}"</em></p><p>We have relevant experience in this area and believe we can be a strong partner for your team.</p>` : ""}

<p>We'd like to schedule a brief call to understand your needs better and share how we've helped similar organizations. ${contactPreference === "Phone Call" ? "Since you prefer a phone call, we'll reach out directly — please let us know your availability." : "Please reply to this email with a time that works for you, or use the scheduling link we sent separately."}</p>

<p>Looking forward to connecting.</p>

<p>Best regards,<br>
<strong>Hephzibah Technologies Team</strong></p>
  `.trim();

  const payload = {
    doctype: "Communication",
    communication_type: "Communication",
    communication_medium: "Email",
    sent_or_received: "Sent",
    status: "Linked",
    subject,
    content,
    sender: process.env.FROM_EMAIL || "",
    sender_full_name: "Hephzibah Technologies Team",
    recipients: email,
    reference_doctype: "CRM Lead",
    reference_name: leadName,
    send_email: 0,
    read_by_recipient: 0,
  };

  const response = await fetch(`${getFrappeUrl()}/api/resource/Communication`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: authHeader(),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Email draft creation failed (${response.status}): ${text}`);
  }

  return await response.json();
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Creates a CRM Lead in Frappe from contact form data, then attaches a note with full form details
// Linked with <-> leadController <-> createNote <-> buildLeadNoteFromForm

async function createLead(form) {
  const firstName = form.firstName || form.firstname || form.fname || "";
  const lastName = form.lastName || form.lastname || form.lname || "";
  const email = form.email || form.Email || "";
  const mobile = form.mobileNumber || form.phone || form.mobile || "";
  const company = form.organization || form.company || "";
  const source = referralToSource[form.referral] || null;

  const buildPayload = (includeSource) => ({
    first_name: firstName,
    last_name: lastName,
    email: email,
    mobile_no: mobile,
    phone: mobile,
    organization: company,
    job_title: form.role || "",
    industry: form.orgType || "",
    ...(includeSource && source ? { source } : {}),
    ...(form.message           ? { website_message: form.message } : {}),
    ...(form.interest          ? { primary_interest: form.interest } : {}),
    ...(form.contactPreference ? { preferred_contact: form.contactPreference === "Phone Call" ? "Phone" : form.contactPreference } : {}),
    ...(form.referral          ? { how_found_us: form.referral } : {}),
  });

  let response = await fetch(`${getFrappeUrl()}/api/resource/CRM Lead`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authHeader() },
    body: JSON.stringify(buildPayload(true)),
  });

  // Retry without source if it fails link validation
  if (!response.ok) {
    const text = await response.text();
    if (response.status === 417 && text.includes("Source")) {
      logger.warn({ source }, "⚠️ Source not found in CRM, retrying without source");
      response = await fetch(`${getFrappeUrl()}/api/resource/CRM Lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: authHeader() },
        body: JSON.stringify(buildPayload(false)),
      });
      if (!response.ok) {
        const errText = await response.text();
        logger.error({ status: response.status, body: errText }, "Frappe CRM lead creation failed");
        throw new Error(`Frappe CRM error ${response.status}: ${errText}`);
      }
    } else {
      logger.error({ status: response.status, body: text }, "Frappe CRM lead creation failed");
      throw new Error(`Frappe CRM error ${response.status}: ${text}`);
    }
  }

  const data = await response.json();
  const leadName = data?.data?.name;
  logger.info({ name: leadName }, "✅ Lead created in Frappe CRM");

  if (leadName && form.notes) {
    try {
      await createNote(leadName, buildLeadNoteFromForm(form));
      logger.info({ leadName }, "✅ Note created in Frappe CRM");
    } catch (noteErr) {
      logger.warn({ err: noteErr.message }, "⚠️ Failed to create note in Frappe CRM");
    }
  }

  return data;
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Creates a meeting note on a CRM Lead with booking details such as date, time, and join link
// Linked with <-> leadController <-> scheduleController

async function createMeetingNote(leadName, booking) {
  const { date, time, duration, topic, joinLink, timezone, source } = booking;
  const content = [
    `<p><strong>Meeting Booked${source ? ` via ${source}` : ""}</strong></p>`,
    `<p><strong>Date:</strong> ${date}</p>`,
    `<p><strong>Time:</strong> ${time}${timezone ? ` (${timezone})` : ""}</p>`,
    duration ? `<p><strong>Duration:</strong> ${duration} min</p>` : "",
    topic ? `<p><strong>Topic:</strong> ${topic}</p>` : "",
    joinLink ? `<p><strong>Meeting Link:</strong> <a href="${joinLink}">${joinLink}</a></p>` : "",
  ].filter(Boolean).join("\n");

  const payload = {
    title: `Meeting Scheduled — ${date} ${time}`,
    content,
    reference_doctype: "CRM Lead",
    reference_docname: leadName,
  };

  const response = await fetch(`${getFrappeUrl()}/api/resource/FCRM Note`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authHeader() },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Meeting note creation failed (${response.status}): ${text}`);
  }
  return await response.json();
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Converts a 12-hour time string (e.g. "02:30 PM") to 24-hour format (e.g. "14:30:00")
// Linked with <-> createEvent <-> createCrmTask

function to24h(time12) {
  const m = String(time12).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return "00:00:00";
  let hour = parseInt(m[1], 10);
  const minute = parseInt(m[2], 10);
  const period = (m[3] || "").toUpperCase();
  if (period === "PM" && hour !== 12) hour += 12;
  if (period === "AM" && hour === 12) hour = 0;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`;
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Adds a number of minutes to a date + 24h time string and returns the result as a Frappe datetime string
// Linked with <-> createEvent

function addMinutesToDateTime(date, time24, minutes) {
  const d = new Date(`${date}T${time24}`);
  d.setMinutes(d.getMinutes() + Number(minutes || 0));
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Creates a Frappe Event linked to a CRM Lead with meeting start/end times and participant details
// Linked with <-> leadController <-> scheduleController <-> to24h <-> addMinutesToDateTime

async function createEvent(leadName, booking) {
  const { date, time, duration, topic, joinLink, timezone, name, email } = booking;
  const time24 = to24h(time);
  const startsOn = `${date} ${time24}`;
  const endsOn = addMinutesToDateTime(date, time24, duration || 30);

  const description = [
    topic ? `<p><strong>Topic:</strong> ${topic}</p>` : "",
    name ? `<p><strong>With:</strong> ${name}${email ? ` (${email})` : ""}</p>` : "",
    timezone ? `<p><strong>Timezone:</strong> ${timezone}</p>` : "",
    joinLink ? `<p><strong>Join:</strong> <a href="${joinLink}">${joinLink}</a></p>` : "",
  ].filter(Boolean).join("\n");

  const payload = {
    subject: topic ? `${topic}${name ? ` — ${name}` : ""}` : `Meeting${name ? ` — ${name}` : ""}`,
    starts_on: startsOn,
    ends_on: endsOn,
    status: "Open",
    event_category: "Meeting",
    event_type: "Private",
    all_day: 0,
    description,
    reference_doctype: leadName ? "CRM Lead" : null,
    reference_docname: leadName || null,
    event_participants: leadName
      ? [{ doctype: "Event Participants", reference_doctype: "CRM Lead", reference_docname: leadName }]
      : [],
  };

  const response = await fetch(`${getFrappeUrl()}/api/resource/Event`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authHeader() },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Event creation failed (${response.status}): ${text}`);
  }
  return await response.json();
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Creates a CRM Task linked to a CRM Lead as a follow-up action for a scheduled meeting
// Linked with <-> leadController <-> scheduleController <-> to24h

async function createCrmTask(leadName, booking) {
  const { date, time, duration, topic, joinLink, timezone, name, email } = booking;
  const time24 = to24h(time);
  const dueDate = `${date} ${time24}`;

  const description = [
    topic ? `<p><strong>Topic:</strong> ${topic}</p>` : "",
    name ? `<p><strong>With:</strong> ${name}${email ? ` (${email})` : ""}</p>` : "",
    timezone ? `<p><strong>Timezone:</strong> ${timezone}</p>` : "",
    duration ? `<p><strong>Duration:</strong> ${duration} min</p>` : "",
    joinLink ? `<p><strong>Join:</strong> <a href="${joinLink}">${joinLink}</a></p>` : "",
  ].filter(Boolean).join("\n");

  const payload = {
    title: topic ? `${topic}${name ? ` — ${name}` : ""}` : `Meeting${name ? ` — ${name}` : ""}`,
    status: "Todo",
    priority: "Medium",
    due_date: dueDate,
    description,
    reference_doctype: "CRM Lead",
    reference_docname: leadName,
  };

  const response = await fetch(`${getFrappeUrl()}/api/resource/CRM Task`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authHeader() },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`CRM Task creation failed (${response.status}): ${text}`);
  }
  return await response.json();
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Submits a career application to ERPNext Career Inquiry via form-encoded POST
// Linked with <-> leadController <-> extractField <-> extractExperienceFromMessage <-> stripStructuredLines

async function submitCareerInquiry(form) {
  const firstName = form.firstName || form.firstname || form.fname || "";
  const lastName = form.lastName || form.lastname || form.lname || "";
  const email = form.email || form.Email || "";
  const mobile = form.mobileNumber || form.phone || form.mobile || "";
  const role = form.role || "";
  const experience = form.experience != null ? String(form.experience) : extractExperienceFromMessage(form.message);
  const linkedIn = form.linkedIn || extractField(form.message, "LinkedIn") || "";
  const resumeLink = form.resumeLink || extractField(form.message, "Resume Link") || "";
  const portfolio = form.portfolioLink || extractField(form.message, "Portfolio") || "";
  const tellUs = stripStructuredLines(form.message) || form.message || "";

  const payload = new URLSearchParams();
  payload.append("first_name", firstName);
  payload.append("last_name", lastName);
  payload.append("email", email);
  payload.append("phone_number", mobile);
  payload.append("role_applying_for", role);
  payload.append("years_of_experience", experience || "0");
  payload.append("linkedin_profile_url", linkedIn);
  payload.append("tell_us_about_yourself", tellUs);
  if (resumeLink) payload.append("resume_link", resumeLink);
  if (portfolio) payload.append("portfolio_site", portfolio);
  if (form.referral) payload.append("how_did_you_hear", form.referral);

  const response = await fetch(
    `${getFrappeUrl()}/api/method/erpnext.setup.doctype.career_inquiry.career_inquiry.submit_career_inquiry`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: authHeader(),
      },
      body: payload.toString(),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Career Inquiry submission failed (${response.status}): ${text}`);
  }
  const data = await response.json();
  logger.info({ name: data?.message?.name }, "✅ Career Inquiry created in ERPNext");
  return data;
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Extracts a labeled field value (e.g. "LinkedIn: <value>") from a plain-text message
// Linked with <-> submitCareerInquiry

function extractField(text, label) {
  if (!text) return "";
  const m = text.match(new RegExp(`${label}:\\s*([^\\n]+)`, "i"));
  return m ? m[1].trim() : "";
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Parses years of experience from a free-text message string
// Linked with <-> submitCareerInquiry

function extractExperienceFromMessage(text) {
  if (!text) return "";
  const m = text.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?)/i);
  return m ? m[1] : "";
}

// Author: Lijish Wilson S - 2026-05-06
// Description: Strips structured label lines (LinkedIn, Resume Link, Portfolio) from a message before saving
// Linked with <-> submitCareerInquiry

function stripStructuredLines(text) {
  if (!text) return "";
  return text
    .split("\n")
    .filter((l) => !/^(LinkedIn|Resume Link|Resume File|Portfolio):/i.test(l.trim()))
    .join("\n")
    .trim();
}

export default { createLead, createEmailDraft, createMeetingNote, createNote, createEvent, createCrmTask, submitCareerInquiry };
