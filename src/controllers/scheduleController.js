import { getScheduleHTML, getMessageHTML } from "../utils/scheduleTemplate.js";
import { validateScheduleToken, markTokenUsed, isSlotAvailable, bookTimeSlot, getAvailableSlotsForDate } from "../utils/scheduleTokenMysql.js";
import { getBookingConfirmationEmail } from "../utils/emailTemplates.js";
import { generateICalEvent } from "../utils/icalGenerator.js";
import logger from "../utils/logger.js";
import emailService from "../utils/emailService.js";
import vTigerClient from "../utils/vTigerClient.js";
import frappeCrmClient from "../utils/frappeCrmClient.js";
import { createMeetLink } from "../utils/googleMeetClient.js";

// Author: Lijish Wilson S - 2026-05-06
// Description: Extracts the CRM lead name from token lead data using multiple possible field names
// Linked with <-> submitBooking

const extractCrmLeadName = (leadData) =>
  leadData?.crmLeadName || leadData?.leadName || leadData?.lead_name || leadData?.name || null;

// Author: Lijish Wilson S - 2026-05-06
// Description: Renders the legacy server-side HTML scheduling page, gated by a valid token in the query string
// Linked with <-> scheduleTokenMysql <-> scheduleTemplate

export const renderSchedulePage = async (req, res) => {
  const token = req.query.t;

  if (!token) {
    return res.status(400).send(getMessageHTML('Invalid Link', 'This scheduling link is missing or invalid.', 'error'));
  }

  const validation = await validateScheduleToken(token);

  if (!validation.valid) {
    return res.status(410).send(getMessageHTML(validation.error, 'Please request a new scheduling link from our team.', 'expired'));
  }

  const userData = validation.data.leadData;
  const html = getScheduleHTML(userData);

  logger.info({ token }, "Schedule page loaded, token marked as used");

  res.send(html);
};

// Author: Lijish Wilson S - 2026-05-06
// Description: Validates a scheduling token and returns the associated lead data for the frontend scheduling UI
// Linked with <-> scheduleTokenMysql

export const getTokenInfo = async (req, res) => {
  const { token } = req.query;

  if (!token) {
    return res.status(400).json({ success: false, error: 'Token is required' });
  }

  const validation = await validateScheduleToken(token);

  if (!validation.valid) {
    return res.status(410).json({
      success: false,
      error: validation.error,
      type: validation.error.includes('expired') ? 'expired' : 'invalid'
    });
  }

  res.json({
    success: true,
    data: validation.data.leadData
  });
};

// Author: Lijish Wilson S - 2026-05-06
// Description: Processes a meeting booking — validates the token, books the slot, creates a Meet link,
//              pushes to CRM, and sends a confirmation email with iCal attachment
// Linked with <-> scheduleTokenMysql <-> googleMeetClient <-> frappeCrmClient <-> vTigerClient <-> emailService <-> icalGenerator

export const submitBooking = async (req, res) => {
  try {
    const { token, date, time, duration, topic, name, email, organization, notes, locationMetadata } = req.body;

    if (!date || !time || !email) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    // Reject bookings for today or past dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const requestedDate = new Date(date + 'T00:00:00');
    if (requestedDate <= today) {
      return res.status(400).json({ success: false, error: 'Bookings must be made at least one day in advance.' });
    }

    // If token is provided, validate it one last time and mark it as used later
    let crmLeadName = null;
    if (token) {
      const validation = await validateScheduleToken(token);
      if (!validation.valid) {
        return res.status(410).json({ success: false, error: 'This scheduling link is no longer valid or has already been used.' });
      }
      crmLeadName = extractCrmLeadName(validation.data?.leadData);
    }

    // Check if slot is still available
    if (!(await isSlotAvailable(date, time))) {
      return res.status(409).json({ success: false, error: 'This time slot is no longer available. Please select another time.' });
    }

    // Atomically book the slot
    const booked = await bookTimeSlot(date, time, { name, email });

    if (!booked) {
      return res.status(409).json({ success: false, error: 'This time slot was just taken. Please select another time.' });
    }

    // Mark token as used successfully
    if (token) {
      await markTokenUsed(token);
    }

    logger.info({ date, time, email, token: !!token }, "Time slot successfully booked");

    // Create Google Meet link
    let joinLink = process.env.MEETING_JOIN_LINK || 'https://meet.google.com/lookup/hephzibah';
    try {
      const meetLink = await createMeetLink({ date, time, duration, name, email, topic });
      if (meetLink) {
        joinLink = meetLink;
        logger.info({ joinLink }, "✅ Google Meet link generated");
      }
    } catch (meetError) {
      logger.warn({ error: meetError.message }, "⚠️ Failed to create Google Meet, using fallback link");
    }

    // Create meeting event in vTiger CRM Calendar
    try {
      await vTigerClient.createEvent({
        date,
        time,
        duration,
        topic,
        name,
        email,
        notes,
        locationMetadata,
        joinLink
      });
    } catch (vtigerError) {
      logger.warn({ error: vtigerError.message }, "⚠️ Failed to create vTiger calendar event, but booking confirmed");
    }

    // Push notes + meeting details to the linked Frappe CRM Lead, if any
    if (crmLeadName) {
      if (notes && String(notes).trim()) {
        try {
          await frappeCrmClient.createNote(crmLeadName, {
            title: `Notes from ${name || email}`,
            content: `<p><strong>Submitted via scheduling page</strong></p><p>${String(notes).replace(/\n/g, "<br>")}</p>`,
          });
          logger.info({ crmLeadName }, "✅ User notes pushed to Frappe CRM lead");
        } catch (noteErr) {
          logger.warn({ err: noteErr.message }, "⚠️ Failed to push user notes to Frappe CRM");
        }
      }

      try {
        await frappeCrmClient.createMeetingNote(crmLeadName, {
          date,
          time,
          duration,
          topic,
          joinLink,
          timezone: locationMetadata?.timezone || "America/New_York",
          source: "Scheduling Link",
        });
        logger.info({ crmLeadName }, "✅ Meeting assigned to Frappe CRM lead");
      } catch (meetingNoteErr) {
        logger.warn({ err: meetingNoteErr.message }, "⚠️ Failed to assign meeting to Frappe CRM lead");
      }

      try {
        await frappeCrmClient.createEvent(crmLeadName, {
          date,
          time,
          duration,
          topic,
          joinLink,
          timezone: locationMetadata?.timezone || "America/New_York",
          name,
          email,
        });
        logger.info({ crmLeadName }, "✅ Event added to CRM Lead");
      } catch (eventErr) {
        logger.warn({ err: eventErr.message }, "⚠️ Failed to add Event to CRM Lead");
      }

      try {
        await frappeCrmClient.createCrmTask(crmLeadName, {
          date,
          time,
          duration,
          topic,
          joinLink,
          timezone: locationMetadata?.timezone || "America/New_York",
          name,
          email,
        });
        logger.info({ crmLeadName }, "✅ CRM Task created for meeting");
      } catch (taskErr) {
        logger.warn({ err: taskErr.message }, "⚠️ Failed to create CRM Task for meeting");
      }
    }

    // Generate iCal event
    const icalContent = generateICalEvent(date, time, parseInt(duration), topic, name, email, joinLink);

    // Send confirmation email with calendar attachment
    const confirmationEmail = getBookingConfirmationEmail(name, date, time, duration, topic, joinLink);

    await emailService.sendEmail({
      to: email,
      subject: `✅ Meeting Confirmed: ${date} at ${time}`,
      html: confirmationEmail,
      attachments: [{
        filename: 'meeting.ics',
        content: icalContent,
        contentType: 'text/calendar'
      }]
    });

    // Also send to internal team
    if (process.env.NOTIFICATION_EMAIL) {
      await emailService.sendEmail({
        to: process.env.NOTIFICATION_EMAIL,
        subject: `New Meeting Scheduled: ${name}`,
        html: `<p>A new meeting has been scheduled:</p><ul><li>Name: ${name}</li><li>Email: ${email}</li><li>Date: ${date}</li><li>Time: ${time}</li><li>Duration: ${duration}min</li><li>Topic: ${topic}</li></ul>`,
        attachments: [{
          filename: 'meeting.ics',
          content: icalContent,
          contentType: 'text/calendar'
        }]
      });
    }

    res.json({
      success: true,
      message: 'Meeting scheduled successfully'
    });

  } catch (error) {
    logger.error({ err: error.message }, "Error processing booking");
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

// Author: Lijish Wilson S - 2026-05-06
// Description: Returns all time slots for a requested future date, each marked as available or booked
// Linked with <-> scheduleTokenMysql <-> ScheduleManager (frontend)

export const getAvailableSlots = async (req, res) => {
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({ success: false, error: 'Date is required' });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const requestedDate = new Date(date + 'T00:00:00');
  if (requestedDate <= today) {
    return res.status(400).json({ success: false, error: 'Cannot fetch slots for today or past dates.' });
  }

  const availableSlots = await getAvailableSlotsForDate(date);

  res.json({
    success: true,
    slots: availableSlots
  });
};
