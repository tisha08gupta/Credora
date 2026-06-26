import nodemailer from 'nodemailer';
import twilio from 'twilio';
import { config } from '../config/index.js';

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: config.email.host,
  port: config.email.port,
  secure: config.email.secure,
  auth: {
    user: config.email.user,
    pass: config.email.password,
  },
});

// Initialize Twilio client (with fallback for demo/testing)
let twilioClient: ReturnType<typeof twilio> | null = null;
try {
  if (config.sms.accountSid && config.sms.accountSid.startsWith('AC')) {
    twilioClient = twilio(config.sms.accountSid, config.sms.authToken);
  } else {
    console.warn('⚠️ Twilio not configured properly. SMS will not be sent. Please set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env');
  }
} catch (error) {
  console.warn('⚠️ Failed to initialize Twilio client:', error);
  twilioClient = null;
}

/**
 * Send Welcome Email
 */
export const sendWelcomeEmail = async (
  email: string,
  name: string,
  userType: 'INSTITUTE' | 'STUDENT'
): Promise<void> => {
  const mailOptions = {
    from: config.email.from,
    to: email,
    subject: `🎉 Welcome to Credora - ${userType} Registration Successful`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Welcome to Credora!</h1>
            </div>
            <div class="content">
              <p>Hello ${name},</p>
              <p>Your ${userType.toLowerCase()} registration with Credora was successful!</p>
              <p>You can now login to your account and start using our certificate management system.</p>
              <p>If you have any questions, feel free to contact our support team.</p>
              <p>Welcome aboard!</p>
              <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
              <p style="font-size: 12px; color: #777;">© 2024 Credora. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};

/**
 * Send OTP email
 */
export const sendOTPEmail = async (
  email: string,
  emailOTP: string,
  phoneOTP: string
): Promise<void> => {
  const mailOptions = {
    from: config.email.from,
    to: email,
    subject: '🔐 Credora - Your Login OTP',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .otp-box { background: white; border: 2px solid #667eea; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center; }
            .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Credora Login OTP</h1>
            </div>
            <div class="content">
              <p>Hello,</p>
              <p>Your OTP for Credora login is:</p>
              <div class="otp-box">
                <div class="otp-code">${emailOTP}</div>
              </div>
              <p>This OTP is valid for 10 minutes and can only be used once.</p>
              <p>For security reasons, please do not share this OTP with anyone.</p>
              <p>If you didn't request this OTP, please ignore this email.</p>
              <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
              <p style="font-size: 12px; color: #777;">© 2024 Credora. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};

/**
 * Send OTP SMS
 */
export const sendOTPSMS = async (
  phoneNumber: string,
  otp: string
): Promise<void> => {
  if (!twilioClient) {
    console.warn('⚠️ Twilio not configured. SMS not sent. Phone OTP:', otp, 'to:', phoneNumber);
    return;
  }
  
  try {
    await twilioClient.messages.create({
      body: `🔐 Credora Login OTP: ${otp}\n\nThis OTP is valid for 10 minutes.`,
      from: config.sms.fromPhoneNumber,
      to: phoneNumber,
    });
  } catch (error) {
    console.error('❌ Error sending SMS:', error);
    // In production, you might want to throw the error
    // For now, we'll log it and continue
    throw error;
  }
};

/**
 * Send Approval Email
 */
export const sendApprovalEmail = async (
  email: string,
  name: string,
  status: 'APPROVED' | 'REJECTED',
  rejectionReason?: string
): Promise<void> => {
  const mailOptions = {
    from: config.email.from,
    to: email,
    subject: `📋 Credora - Institute Application ${status}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: ${status === 'APPROVED' ? '#4CAF50' : '#F44336'}; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>${status === 'APPROVED' ? '🎉' : '⚠️'} Institute Application ${status}</h1>
            </div>
            <div class="content">
              <p>Hello ${name},</p>
              <p>Your institute application has been <strong>${status.toLowerCase()}</strong>.</p>
              ${status === 'REJECTED' && rejectionReason ? `<p>Reason: ${rejectionReason}</p>` : ''}
              ${status === 'APPROVED' ? '<p>You can now login to your account and start using our certificate management system.</p>' : '<p>If you believe this decision is incorrect, please contact our support team.</p>'}
              <p>Thank you for choosing Credora!</p>
              <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
              <p style="font-size: 12px; color: #777;">© 2024 Credora. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};