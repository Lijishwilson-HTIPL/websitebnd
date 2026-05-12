import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import logger from "./logger.js";

// Helper: Parse logs for Historical CRM Stats
export const getCRMStats = () => {
  let stats = {
    success: 0,
    failed: 0,
    activity: [],
    orgTypes: {},
    interests: {},
    errors: {},
    history: {} // success/fail by date
  };

  try {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const logDir = path.join(__dirname, "..", "..", "logs");
    if (fs.existsSync(logDir)) {
      const files = fs.readdirSync(logDir).filter(f => f.startsWith("server") && f.endsWith(".log"));
      
      files.forEach(file => {
        const filePath = path.join(logDir, file);
        const logs = fs.readFileSync(filePath, "utf-8").split("\n");
        
        let capturingForm = false;
        let formBuffer = "";
        let currentTimestamp = "";

        logs.forEach(line => {
          const tsMatch = line.match(/^\[(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3})\]/);
          if (tsMatch) {
            currentTimestamp = tsMatch[1];
            const logDate = currentTimestamp.split(" ")[0];
            if (!stats.history[logDate]) stats.history[logDate] = { success: 0, failed: 0 };

            if (line.includes("📩 Incoming Lead Submission")) {
              capturingForm = true;
              formBuffer = "";
            } else if (line.includes("✅ Lead Created Successfully")) {
              stats.success++;
              stats.history[logDate].success++;
              stats.activity.push({ time: new Date(currentTimestamp), status: "Success", detail: "Lead Captured" });
              capturingForm = false;
            } else if (line.includes("❌") || line.includes("🔥")) {
              stats.failed++;
              stats.history[logDate].failed++;
              const errorMsg = line.split("): ")[1] || "Execution Error";
              stats.errors[errorMsg] = (stats.errors[errorMsg] || 0) + 1;
              stats.activity.push({ time: new Date(currentTimestamp), status: "Failed", detail: errorMsg });
              capturingForm = false;
            }
          } else if (capturingForm) {
            const trimmedLine = line.trim();
            if (trimmedLine.startsWith("form: {")) {
                formBuffer = "{";
            } else if (formBuffer !== "") {
                formBuffer += trimmedLine;
                if (trimmedLine === "}") {
                    try {
                        const form = JSON.parse(formBuffer);
                        const org = form.organization || form.orgType;
                        const interest = form.interest;
                        if (org) stats.orgTypes[org] = (stats.orgTypes[org] || 0) + 1;
                        if (interest) stats.interests[interest] = (stats.interests[interest] || 0) + 1;
                    } catch(e) {
                      // Silently ignore partial/malformed JSON in logs
                    }
                    capturingForm = false;
                    formBuffer = "";
                }
            }
          }
        });
      });
      stats.activity.sort((a, b) => b.time - a.time);
      stats.activity = stats.activity.slice(0, 10);
    }
  } catch (err) {
    logger.error({ err: err.message, stack: err.stack }, "❌ Error aggregating logs for dashboard");
  }
  return stats;
};