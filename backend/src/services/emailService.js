import nodemailer from "nodemailer";

// Create a transporter using Gmail (you can configure other services)
const createTransporter = () => {
    return nodemailer.createTransport({
        service: "gmail", // You can use other services like SendGrid, Mailgun, etc.
        auth: {
            user: process.env.EMAIL_USER, // Your email address
            pass: process.env.EMAIL_PASSWORD, // Your email password or app-specific password
        },
    });
};

// Generate a 6-digit OTP
export const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP email
export const sendOTPEmail = async (email, otp, fullname) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: `"Volunteer Application" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Email Verification - OTP",
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            background-color: #f4f4f4;
                            margin: 0;
                            padding: 0;
                        }
                        .email-container {
                            max-width: 600px;
                            margin: 20px auto;
                            background-color: #ffffff;
                            border-radius: 10px;
                            overflow: hidden;
                            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                        }
                        .header {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: #ffffff;
                            padding: 30px;
                            text-align: center;
                        }
                        .header h1 {
                            margin: 0;
                            font-size: 28px;
                        }
                        .content {
                            padding: 40px 30px;
                            text-align: center;
                        }
                        .content h2 {
                            color: #333333;
                            margin-bottom: 20px;
                        }
                        .content p {
                            color: #666666;
                            line-height: 1.6;
                            margin-bottom: 30px;
                        }
                        .otp-box {
                            background-color: #f8f9fa;
                            border: 2px dashed #667eea;
                            border-radius: 8px;
                            padding: 20px;
                            margin: 30px 0;
                        }
                        .otp-code {
                            font-size: 36px;
                            font-weight: bold;
                            color: #667eea;
                            letter-spacing: 8px;
                            margin: 10px 0;
                        }
                        .footer {
                            background-color: #f8f9fa;
                            padding: 20px;
                            text-align: center;
                            color: #999999;
                            font-size: 12px;
                        }
                        .warning {
                            color: #e74c3c;
                            font-size: 14px;
                            margin-top: 20px;
                        }
                    </style>
                </head>
                <body>
                    <div class="email-container">
                        <div class="header">
                            <h1>🎯 Volunteer Application</h1>
                        </div>
                        <div class="content">
                            <h2>Hello ${fullname}! 👋</h2>
                            <p>Thank you for registering with us. To complete your registration, please verify your email address using the OTP below:</p>
                            
                            <div class="otp-box">
                                <p style="margin: 0; color: #666666; font-size: 14px;">Your verification code is:</p>
                                <div class="otp-code">${otp}</div>
                                <p style="margin: 0; color: #999999; font-size: 12px;">This code will expire in 10 minutes</p>
                            </div>
                            
                            <p>If you didn't request this verification, please ignore this email.</p>
                            
                            <p class="warning">⚠️ Never share this OTP with anyone!</p>
                        </div>
                        <div class="footer">
                            <p>© 2026 Volunteer Application. All rights reserved.</p>
                            <p>This is an automated email. Please do not reply to this message.</p>
                        </div>
                    </div>
                </body>
                </html>
            `,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent: " + info.response);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error("Error sending email:", error);
        throw new Error("Failed to send verification email");
    }
};

// Send password reset email (for future use)
export const sendPasswordResetEmail = async (email, resetToken, fullname) => {
    try {
        const transporter = createTransporter();
        const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

        const mailOptions = {
            from: `"Volunteer Application" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Password Reset Request",
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body { font-family: Arial, sans-serif; background-color: #f4f4f4; }
                        .email-container { max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 10px; }
                        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; padding: 30px; text-align: center; }
                        .content { padding: 40px 30px; }
                        .button { background-color: #667eea; color: #ffffff; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
                        .footer { background-color: #f8f9fa; padding: 20px; text-align: center; color: #999999; font-size: 12px; }
                    </style>
                </head>
                <body>
                    <div class="email-container">
                        <div class="header">
                            <h1>Password Reset</h1>
                        </div>
                        <div class="content">
                            <h2>Hello ${fullname},</h2>
                            <p>We received a request to reset your password. Click the button below to reset it:</p>
                            <a href="${resetLink}" class="button">Reset Password</a>
                            <p>This link will expire in 1 hour.</p>
                            <p>If you didn't request a password reset, please ignore this email.</p>
                        </div>
                        <div class="footer">
                            <p>© 2026 Volunteer Application. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
            `,
        };

        const info = await transporter.sendMail(mailOptions);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error("Error sending password reset email:", error);
        throw new Error("Failed to send password reset email");
    }
};
