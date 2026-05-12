import { google } from 'googleapis';
import dotenv from 'dotenv';
import logger from './logger.js';

dotenv.config();

const oauth2Client = new google.auth.OAuth2(
  process.env.Client_ID,
  process.env.Client_Secret,
  'https://developers.google.com/oauthplayground'
);

oauth2Client.setCredentials({
  refresh_token: process.env.Refresh_Token
});

const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

// Using oauth2Client.request directly for Google Meet API to bypass library loading issues
// Step 1: GET the space to resolve the real resource name (meeting code is just an alias)
// Step 2: PATCH using the real resource name to set accessType=OPEN
const patchMeetSpace = async (meetingCode) => {
  const baseUrl = 'https://meet.googleapis.com/v2';

  // GET: Resolve the real space name from the meeting code alias
  const getRes = await oauth2Client.request({
    url: `${baseUrl}/spaces/${meetingCode}`,
    method: 'GET'
  });

  // The real resource name is like "spaces/cZ7tgk5JdmgB"
  const spaceName = getRes.data.name;
  logger.info(`Resolved space name: ${spaceName}`);

  // PATCH: Set accessType to OPEN using the real resource name
  return oauth2Client.request({
    url: `${baseUrl}/${spaceName}`,
    method: 'PATCH',
    params: {
      updateMask: 'config.accessType'
    },
    data: {
      config: {
        accessType: 'OPEN'
      }
    }
  });
};

/**
 * Creates a Google Calendar event with a Google Meet link.
 * @param {Object} eventData - contains date, time, duration, name, email, topic
 * @returns {Promise<string>} - The Google Meet link (hangoutLink)
 */
export const createMeetLink = async (eventData) => {
  try {
    const { date, time, duration, name, email, topic } = eventData;
    
    // Parse time
    const match = time.match(/(\d+):(\d+)\s*(AM|PM)/i);
    let h = parseInt(match[1]);
    const m = parseInt(match[2]);
    if (match[3].toUpperCase() === 'PM' && h !== 12) h += 12;
    if (match[3].toUpperCase() === 'AM' && h === 12) h = 0;

    // Build ISO string in ET — Google Calendar interprets it relative to timeZone field
    const pad = (n) => String(n).padStart(2, '0');
    const startDateTime = `${date}T${pad(h)}:${pad(m)}:00`;
    const endH = Math.floor((h * 60 + m + (parseInt(duration) || 30)) / 60) % 24;
    const endM = (m + (parseInt(duration) || 30)) % 60;
    const endDateTime = `${date}T${pad(endH)}:${pad(endM)}:00`;

    const event = {
      summary: `${topic} Meeting - ${name}`,
      description: `Scheduled via website scheduler for ${name} (${email})`,
      start: {
        dateTime: startDateTime,
        timeZone: 'America/New_York',
      },
      end: {
        dateTime: endDateTime,
        timeZone: 'America/New_York',
      },
      attendees: [
        { email: email },
        { email: process.env.FROM_EMAIL || 'meetings@hephzibahtech.com' }
      ],
      conferenceData: {
        createRequest: {
          requestId: `m${Date.now()}`,
          conferenceSolutionKey: { type: 'hangoutsMeet' }
        }
      },
      // Ensure guests have open permissions
      guestsCanInviteOthers: true,
      guestsCanSeeOtherGuests: true,
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      conferenceDataVersion: 1,
      requestBody: event,
    });

    const hangoutLink = response.data.hangoutLink;

    // --- NEW: Attempt to set Meeting Access to "OPEN" (bypass lobby) ---
    if (hangoutLink) {
      try {
        // Extract meeting code (space name) from link: meet.google.com/abc-defg-hij
        const meetingCode = hangoutLink.split('/').pop();
        if (meetingCode) {
          logger.info(`🔧 Configuring Google Meet space ${meetingCode} for OPEN access...`);
          
          await patchMeetSpace(meetingCode);
          
          logger.info('✅ Google Meet access set to OPEN (No knocking required)');
        }
      } catch (meetConfigError) {
        // Log but don't fail the whole booking if Meet settings fail (might be scope related)
        logger.warn('⚠️ Could not set Meet access to OPEN. It will fall back to default settings.');
        logger.warn(`Reason: ${meetConfigError.message}`);
        if (meetConfigError.message.includes('403')) {
          logger.warn('NOTE: This usually means the Broad "meetings.space.settings" OAuth scope is missing.');
        }
      }
    }

    return hangoutLink;
  } catch (error) {
    logger.error(`❌ Error creating Google Meet link: ${error.message}`);
    if (error.response && error.response.data && error.response.data.error) {
      logger.error(`Detailed Error: ${JSON.stringify(error.response.data.error, null, 2)}`);
    }
    return null; 
  }
};
