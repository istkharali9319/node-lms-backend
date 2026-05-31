const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

const sendEmail = async ({ to, subject, html }) => {
  await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });
};

const emailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to LearnSphere!',
    html: `<h1>Hi ${name}, welcome to LearnSphere!</h1><p>Start learning today.</p>`,
  }),
  passwordReset: (resetUrl) => ({
    subject: 'Password Reset Request',
    html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. Expires in 10 minutes.</p>`,
  }),
  enrollmentConfirm: (courseName) => ({
    subject: `Enrolled in ${courseName}`,
    html: `<p>You have successfully enrolled in <strong>${courseName}</strong>. Happy learning!</p>`,
  }),
};

module.exports = { sendEmail, emailTemplates };
