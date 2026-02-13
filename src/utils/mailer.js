// src/helpers/mailer.js
import nodemailer from 'nodemailer';

export const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  secure: process.env.MAIL_SECURE === 'true',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false // 🔑 para self-signed
  }
});

export async function sendMail({ to, subject, html }) {
  return transporter.sendMail({
    from: '"SGACEDOM APP" <sgacedom@yourvirtualassistantonline.com>',
    to,
    subject,
    html
  });
}
