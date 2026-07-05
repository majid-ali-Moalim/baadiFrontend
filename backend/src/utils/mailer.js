import nodemailer from 'nodemailer';

const smtpUser = process.env.SMTP_EMAIL || process.env.SMTP_USER;
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 465),
  secure: String(process.env.SMTP_SECURE || 'true') === 'true',
  auth: {
    user: smtpUser,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendMail({ to, subject, html }) {
  if (!smtpUser || !process.env.SMTP_PASS) {
    throw new Error('SMTP credentials are not set in environment');
  }
  const from = process.env.SMTP_FROM || smtpUser;
  const info = await transporter.sendMail({ from, to, subject, html });
  if (process.env.NODE_ENV !== 'production') {
    console.log('Email sent:', info.messageId);
  }
  return info;
}

export function buildVerificationEmail({ verifyUrl }) {
  return {
    subject: 'Verify your Baadi account',
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6">
        <h2>Verify your email</h2>
        <p>Click the button below to verify your email address.</p>
        <p>
          <a href="${verifyUrl}" style="display:inline-block;padding:10px 16px;background:#7C3AED;color:#fff;text-decoration:none;border-radius:6px">Verify Email</a>
        </p>
        <p>Or copy and paste this link into your browser:</p>
        <p><a href="${verifyUrl}">${verifyUrl}</a></p>
        <p>If you did not create an account, you can ignore this message.</p>
      </div>
    `,
  };
}

export async function sendVerificationCode(email, code) {
  const subject = 'Your Email Verification Code';
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2>Email Verification</h2>
      <p>Your verification code is:</p>
      <h1 style="color: #2b6cb0;">B-${code}</h1>
      <p>This code expires in 10 minutes.</p>
    </div>
  `;
  return sendMail({ to: email, subject, html });
}
