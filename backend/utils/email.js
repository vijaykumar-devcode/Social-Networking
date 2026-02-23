const nodemailer = require('nodemailer');

const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
};

const sendEmail = async ({ to, subject, html }) => {
    const transporter = createTransporter();
    const mailOptions = {
        from: process.env.EMAIL_FROM || 'SocialHub <noreply@socialhub.com>',
        to,
        subject,
        html,
    };
    await transporter.sendMail(mailOptions);
};

const sendPasswordResetEmail = async (email, token, name) => {
    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #0f0f1a; color: #fff; margin: 0; padding: 0; }
        .container { max-width: 480px; margin: 40px auto; background: #1a1a2e; border-radius: 20px; overflow: hidden; border: 1px solid rgba(255,255,255,0.08); }
        .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 40px 32px; text-align: center; }
        .header h1 { margin: 0; font-size: 28px; font-weight: 900; letter-spacing: -1px; }
        .body { padding: 36px 32px; }
        .body p { color: #9ca3af; line-height: 1.6; margin: 0 0 16px; }
        .token-box { background: #0f0f1a; border: 2px solid #6366f1; border-radius: 14px; padding: 20px 24px; text-align: center; margin: 24px 0; }
        .token { font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #818cf8; font-family: monospace; }
        .btn { display: inline-block; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff !important; text-decoration: none; padding: 16px 36px; border-radius: 14px; font-weight: 700; font-size: 15px; margin: 8px 0; }
        .footer { padding: 20px 32px; border-top: 1px solid rgba(255,255,255,0.06); text-align: center; }
        .footer p { color: #4b5563; font-size: 12px; margin: 0; }
        .warning { background: rgba(245,158,11,0.1); border: 1px solid rgba(245,158,11,0.3); border-radius: 10px; padding: 12px 16px; color: #fbbf24 !important; font-size: 13px; margin-top: 16px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 Password Reset</h1>
          <p style="color:rgba(255,255,255,0.8); margin:8px 0 0; font-size:14px;">SocialHub Security</p>
        </div>
        <div class="body">
          <p>Hi <strong style="color:#e5e7eb;">${name}</strong>,</p>
          <p>We received a request to reset your SocialHub password. Use the code below on the Reset Password page:</p>
          <div class="token-box">
            <p style="color:#6b7280; font-size:12px; text-transform:uppercase; letter-spacing:2px; margin:0 0 8px;">Your Reset Token</p>
            <div class="token">${token}</div>
          </div>
          <p style="text-align:center;">Or click the button below to reset directly:</p>
          <div style="text-align:center; margin:20px 0;">
            <a href="${resetUrl}" class="btn">Reset My Password →</a>
          </div>
          <div class="warning">⏱️ This token expires in <strong>15 minutes</strong>. If you didn't request this, you can safely ignore this email.</div>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} SocialHub · This is an automated message, please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
    `;
    await sendEmail({ to: email, subject: '🔐 Reset your SocialHub password', html });
};

module.exports = { sendEmail, sendPasswordResetEmail };
