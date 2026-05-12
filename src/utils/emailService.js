import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import logger from './logger.js';

dotenv.config();

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      pool: true,
      maxConnections: 1,
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    this.verifyConnection();
  }

  async verifyConnection() {
    try {
      await this.transporter.verify();
      logger.info('✅ SMTP Connection verified successfully');
    } catch (error) {
      logger.error({
        error: error.message,
        code: error.code,
        command: error.command,
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT
      }, '❌ SMTP Connection failed');
    }
  }

  async sendEmail(options) {
    try {
      const mailOptions = {
        from: `Hephzibah Technologies Support Team <${process.env.FROM_EMAIL}>`,
        ...options
      };

      const result = await this.transporter.sendMail(mailOptions);
      logger.info({ messageId: result.messageId, to: options.to }, "✅ Email sent successfully");
      return { success: true, result };
    } catch (error) {
      logger.error({ error: error.message, to: options.to }, "❌ Failed to send email");
      return { success: false, error: error.message };
    }
  }

  async sendLeadConfirmationEmail(toEmail, leadData) {
    try {
      const firstName = leadData.firstName || leadData.firstname || leadData.fname || '';
      const lastName = leadData.lastName || leadData.lastname || leadData.lname || '';
      const email = leadData.email || leadData.Email || leadData.user_email || toEmail;
      const phone = leadData.mobileNumber || leadData.phone || leadData.mobile || 'N/A';
      const organization = leadData.organization || leadData.company || leadData.orgType || 'N/A';
      const interest = leadData.interest || leadData.service_interest || 'N/A';

      const mailOptions = {
        from: `Hephzibah Technologies Support Team <${process.env.FROM_EMAIL}>`,
        to: toEmail,
        subject: 'Thank you for contacting Hephzibahtechnologies',
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <p>Thank you for contacting Hephzibah Technologies.<br>
            We have successfully received your inquiry and our team will review your request shortly.</p>

            <p><strong>Below are the details you submitted:</strong></p>
            <ul style="list-style: none; padding: 0;">
              <li><strong>First Name:</strong> ${firstName}</li>
              <li><strong>Last Name:</strong> ${lastName}</li>
              <li><strong>Email:</strong> ${email}</li>
              <li><strong>Phone:</strong> ${phone}</li>
              <li><strong>Organization:</strong> ${organization}</li>
              <li><strong>Interest:</strong> ${interest}</li>
            </ul>

            <p>Our team will get in touch with you soon regarding your inquiry.</p>

            <p>If you have any additional information to share, feel free to reply to this email.</p>

            <p>Best regards,<br>
            <strong>Hephzibah Technologies Support Team</strong><br>
            Hephzibah Technologies.</p>
          </div>
        `
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info({ messageId: info.messageId, to: toEmail }, '📧 Confirmation email sent');
      return { success: true, messageId: info.messageId };
    } catch (error) {
      logger.error({ error: error.message, to: toEmail }, '❌ Error sending confirmation email');
      return { success: false, error: error.message };
    }
  }

  async sendLeadNotificationEmail(toEmail, leadData) {
    try {
      const firstName = leadData.firstName || leadData.firstname || leadData.fname || '';
      const lastName = leadData.lastName || leadData.lastname || leadData.lname || '';
      const email = leadData.email || leadData.Email || leadData.user_email || 'N/A';
      const phone = leadData.mobileNumber || leadData.phone || leadData.mobile || 'N/A';
      const organization = leadData.organization || leadData.company || 'N/A';
      const organizationType = leadData.orgType || 'N/A';
      const role = leadData.role || leadData.title || leadData.designation || 'N/A';
      const interest = leadData.interest || leadData.service_interest || 'N/A';
      const challenge = leadData.message || leadData.description || leadData.challenge || 'N/A';
      const connection = leadData.contactPreference || leadData.preference || 'N/A';
      const referral = leadData.referral || leadData.source_info || 'N/A';

      const mailOptions = {
        from: `Hephzibah Technologies Automated Leads <${process.env.FROM_EMAIL}>`,
        to: toEmail,
        subject: `New Potential Client: ${firstName} ${lastName} - Hephzibah Technologies CRM`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <p>Hi Team,</p>
            <p>A new potential client has submitted a request through the Hephzibah Technologies website.</p>

            <h3 style="color: #0056b3; border-bottom: 1px solid #ddd; padding-bottom: 5px;">Lead Summary</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 5px 0; width: 200px;"><strong>Name:</strong></td><td>${firstName} ${lastName}</td></tr>
              <tr><td style="padding: 5px 0;"><strong>Email:</strong></td><td>${email}</td></tr>
              <tr><td style="padding: 5px 0;"><strong>Phone:</strong></td><td>${phone}</td></tr>
              <tr><td style="padding: 5px 0;"><strong>Organization:</strong></td><td>${organization} (${organizationType})</td></tr>
              <tr><td style="padding: 5px 0;"><strong>Role / Title:</strong></td><td>${role}</td></tr>
              <tr><td style="padding: 5px 0;"><strong>Interested In:</strong></td><td>${interest}</td></tr>
              <tr><td style="padding: 5px 0;"><strong>Connection Preference:</strong></td><td>${connection}</td></tr>
              <tr><td style="padding: 5px 0;"><strong>Referral Source:</strong></td><td>${referral}</td></tr>
            </table>

            <h3 style="color: #0056b3; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-top: 20px;">Challenge or Initiative</h3>
            <p style="background: #f9f9f9; padding: 15px; border-left: 5px solid #0056b3;">${challenge}</p>

            <p>Please review and follow up promptly to convert this lead.</p>
            
            <p>—<br>
            <strong>Automated Lead Notification</strong><br>
            Hephzibah Technologies.</p>
          </div>
        `
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info({ messageId: info.messageId, to: toEmail }, '🔔 Notification email sent');
      return { success: true, messageId: info.messageId };
    } catch (error) {
      logger.error({ error: error.message, to: toEmail }, '❌ Error sending notification email');
      return { success: false, error: error.message };
    }
  }
}

export default new EmailService();
