import fetch from "node-fetch";
import md5 from "md5";
import logger from "./logger.js";
import { config } from "../config/env.js";


class VTigerClient {
  constructor() {
    this.config = config.vtiger;
    this.sessionName = null;
  }

  async getChallengeToken() {
    try {
      const tokenRes = await fetch(
        `${this.config.url}?operation=getchallenge&username=${this.config.username}`
      );
      const tokenData = await tokenRes.json();

      if (!tokenData.success) {
        logger.error({ error: tokenData }, "❌ Vtiger Challenge Error");
        throw new Error(tokenData.error?.message || "Vtiger Challenge Error");
      }

      return tokenData.result.token;
    } catch (error) {
      logger.error({ error: error.message }, "❌ Error getting challenge token");
      throw error;
    }
  }

  async login(token) {
    try {
      const loginRes = await fetch(this.config.url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          operation: "login",
          username: this.config.username,
          accessKey: md5(token + this.config.accessKey),
        }),
      });

      const loginData = await loginRes.json();

      if (!loginData.success) {
        logger.error({ error: loginData }, "❌ Vtiger Login Error");
        throw new Error(loginData.error?.message || "Vtiger Login Error");
      }

      this.sessionName = loginData.result.sessionName;
      return this.sessionName;
    } catch (error) {
      logger.error({ error: error.message }, "❌ Error logging in");
      throw error;
    }
  }
  
  async ensureSession() {
    if (!this.sessionName) {
      logger.info("🔑 No active Vtiger session, initiating login...");
      const token = await this.getChallengeToken();
      await this.login(token);
    }
    return this.sessionName;
  }

  async request(operation, params, isRetry = false) {
    try {
      const sessionName = await this.ensureSession();
      
      const res = await fetch(this.config.url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          operation,
          sessionName,
          ...params
        }),
      });

      const data = await res.json();

      if (!data.success) {
        const errorCode = data.error?.code;
        const errorMessage = data.error?.message || "";

        // Check for session-related errors
        if ((errorCode === 'INVALID_SESSIONID' || errorCode === 'ACCESS_DENIED' || errorMessage.includes('session')) && !isRetry) {
          logger.warn({ errorCode, errorMessage }, "⚠️ Vtiger session expired or invalid. Attempting re-login and retry...");
          this.sessionName = null; // Clear session to force re-login
          return this.request(operation, params, true); // Retry once
        }

        throw new Error(errorMessage || `Vtiger error: ${operation}`);
      }

      return data.result;
    } catch (error) {
      logger.error({ error: error.message, operation }, "❌ Vtiger Request Failed");
      throw error;
    }
  }

  // Helper to get value from various possible keys (for frontend flexibility)
  getVal(data, keys) {
    for (const key of keys) {
      if (data[key] !== undefined && data[key] !== null) return data[key];
    }
    return '';
  }

  async createLead(leadData) {
    try {
      const element = {
        firstname: this.getVal(leadData, ['firstName', 'firstname', 'first_name', 'fname']),
        lastname: this.getVal(leadData, ['lastName', 'lastname', 'last_name', 'lname']),
        email: this.getVal(leadData, ['email', 'Email', 'user_email']),
        company: this.getVal(leadData, ['organization', 'orgType', 'company', 'org_name', 'organisation']),
        title: this.getVal(leadData, ['role', 'title', 'designation', 'job_title']),
        description: this.getVal(leadData, ['message', 'description', 'comments', 'msg']),
        leadsource: "Website",
        mobile: this.getVal(leadData, ['mobileNumber', 'phone', 'mobile', 'contact_number', 'phoneNumber']),
        cf_leads_contactpreferance: this.getVal(leadData, ['contactPreference', 'preference']),
        cf_leads_orgtype: this.getVal(leadData, ['orgType', 'organizationType']),
        cf_leads_interest: this.getVal(leadData, ['interest', 'service_interest', 'subject']),
        cf_leads_referral: this.getVal(leadData, ['referral', 'source_info']),
        cf_leads_role: this.getVal(leadData, ['role', 'user_role']),
      };

      const result = await this.request("create", {
        elementType: "Leads",
        element: JSON.stringify(element)
      });

      logger.info({ resultId: result.id }, "✅ Lead Created Successfully");
      return result;
    } catch (error) {
      logger.error({ error: error.message }, "❌ Error creating lead in Vtiger");
      throw error;
    }
  }

  async createEvent(eventData) {
    try {
      // Parse IST time from frontend selection
      const parseTime12 = (timeStr) => {
        const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (!match) return { h: 9, m: 0 };
        let h = parseInt(match[1]);
        const m = parseInt(match[2]);
        const p = match[3].toUpperCase();
        if (p === 'PM' && h !== 12) h += 12;
        if (p === 'AM' && h === 12) h = 0;
        return { h, m };
      };

      const { h, m } = parseTime12(eventData.time);
      const duration = parseInt(eventData.duration || 30);
      const endM = (m + duration) % 60;
      const endH = h + Math.floor((m + duration) / 60);

      const locationStr = eventData.locationMetadata 
        ? `${eventData.locationMetadata.city || 'Unknown City'}, ${eventData.locationMetadata.country || 'Unknown Country'}` 
        : "Online";

      const element = {
        subject: `${eventData.topic} Meeting - ${eventData.name}`,
        date_start: eventData.date,
        due_date: eventData.date,
        time_start: `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:00`,
        time_end: `${String(endH).padStart(2,'0')}:${String(endM).padStart(2,'0')}:00`,
        activitytype: "Meeting",
        eventstatus: "Planned",
        assigned_user_id: this.config.assignedUserId || "19x1",
        visibility: "Public",
        description: `Scheduled via website scheduler.\n\n` +
          `📍 Detected Location: ${locationStr}\n` +
          `🕒 User Timezone: ${eventData.locationMetadata?.timezone || 'Unknown'}\n\n` +
          `Join Link: ${process.env.MEETING_JOIN_LINK || 'Online Meeting'}\n` +
          `Contact: ${eventData.name} <${eventData.email}>\n` +
          `Notes: ${eventData.notes || 'N/A'}`,
        location: locationStr,
        contact_id: eventData.leadId || ""
      };

      const result = await this.request("create", {
        elementType: "Events",
        element: JSON.stringify(element)
      });

      logger.info({ resultId: result.id, date: eventData.date, time: eventData.time }, "✅ vTiger Calendar Event Created Successfully");
      return result;
    } catch (error) {
      logger.error({ error: error.message }, "❌ Error creating calendar event in vTiger");
      throw error;
    }
  }
}

export default new VTigerClient();