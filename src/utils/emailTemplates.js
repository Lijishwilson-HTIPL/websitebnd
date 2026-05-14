export const getScheduleInvitationEmail = (name, scheduleLink) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Outfit', Arial, sans-serif; line-height: 1.6; color: #1e293b; }
    .container { max-width: 600px; margin: 0 auto; padding: 2rem; }
    .header { color: #ff7051; font-size: 22px; font-weight: 700; margin-bottom: 1rem; }
    .button {
      display: inline-block;
      background: #ff7051;
      color: white !important;
      padding: 14px 28px;
      border-radius: 12px;
      text-decoration: none;
      font-weight: 700;
      margin: 1.5rem 0;
    }
    .note { font-size: 14px; color: #64748b; margin-top: 2rem; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">Hi ${name},</div>
    <p>Thank you for getting in touch with Hephzibah Technologies. We received your request.</p>
    <p>You can now schedule a meeting with our team at a time that works for you:</p>

    <a href="${scheduleLink}" class="button">Schedule Your Meeting →</a>

    <p>This link will automatically expire after 24 hours and can only be used once.</p>

    <p>Best regards,<br>
    Hephzibah Technologies Team</p>

    <div class="note">
      If you did not request this, you can safely ignore this email.
    </div>
  </div>
</body>
</html>
  `;
};

export const getBookingConfirmationEmail = (name, date, time, duration, topic, joinLink) => {
  const finalJoinLink = joinLink || process.env.MEETING_JOIN_LINK || 'https://meet.google.com/lookup/hephzibah';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap');

    body {
      font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      color: #1e293b;
      margin: 0;
      padding: 0;
      background-color: #f8fafc;
    }
    .wrapper { background-color: #f8fafc; padding: 40px 20px; }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 25px rgba(0,0,0,0.05);
    }
    .hero {
      background: linear-gradient(135deg, #ff7051 0%, #ff8c73 100%);
      padding: 40px;
      text-align: center;
      color: white;
    }
    .hero-icon {
      width: 64px; height: 64px;
      background: rgba(255,255,255,0.2);
      border-radius: 16px;
      display: inline-flex;
      align-items: center; justify-content: center;
      margin-bottom: 20px;
    }
    .content { padding: 40px; }
    .header { font-size: 24px; font-weight: 700; color: #0f172a; margin-bottom: 10px; }
    .subtitle { color: #64748b; margin-bottom: 30px; font-size: 16px; }

    .schedule-card {
      background: #f1f5f9;
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 30px;
    }
    .info-row { display: flex; margin-bottom: 16px; }
    .info-item { flex: 1; }
    .label { font-size: 11px; text-transform: uppercase; font-weight: 700; color: #94a3b8; letter-spacing: 0.05em; margin-bottom: 4px; }
    .value { font-size: 15px; font-weight: 600; color: #1e293b; }

    .button {
      display: block;
      background: #1e293b;
      color: #ffffff !important;
      padding: 16px 24px;
      border-radius: 12px;
      text-decoration: none;
      font-weight: 700;
      text-align: center;
      margin: 20px 0;
      box-shadow: 0 4px 12px rgba(30, 41, 59, 0.2);
    }
    .footer {
      text-align: center;
      padding: 30px;
      color: #94a3b8;
      font-size: 13px;
      border-top: 1px solid #f1f5f9;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="hero">
        <h1 style="margin:0; font-size: 28px;">Meeting Confirmed</h1>
      </div>

      <div class="content">
        <p>Hi <strong>${name}</strong>,</p>
        <p class="subtitle">Your meeting with Hephzibah Technologies has been successfully scheduled. We're looking forward to speaking with you!</p>

        <div class="schedule-card">
          <div style="margin-bottom: 20px;">
            <div class="label">Date & Time</div>
            <div style="font-size: 20px; font-weight: 700; color: #ff7051;">${date} at ${time} ET</div>
          </div>

          <table width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td width="50%">
                <div class="label">Duration</div>
                <div class="value">${duration} Minutes</div>
              </td>
              <td>
                <div class="label">Topic</div>
                <div class="value">${topic}</div>
              </td>
            </tr>
          </table>
        </div>

        <div style="text-align: center;">
          <p style="font-size: 14px; color: #64748b; margin-bottom: 10px;">To join the meeting, use the button below:</p>
          <a href="${finalJoinLink}" class="button">Join Online Meeting →</a>
        </div>

        <p style="font-size: 14px; color: #64748b;">
          A calendar invitation (.ics) has been attached to this email.
          You will also receive a reminder 1 hour before the start time.
        </p>
      </div>

      <div class="footer">
        &copy; 2026 Hephzibah Technologies. All rights reserved.<br>
        Empowering businesses through innovative technology.
      </div>
    </div>
  </div>
</body>
</html>
  `;
};
