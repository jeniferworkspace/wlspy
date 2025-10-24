import { Injectable } from '@nestjs/common'
import * as nodemailer from 'nodemailer'
import { CustomLoggerService } from '../core/utils/logger.service'

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter
  private logger = this.loggerService.getLogger('Email')

  constructor(private loggerService: CustomLoggerService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  }

  async sendPasswordResetEmail(email: string, resetUrl: string, firstName?: string): Promise<boolean> {
    try {
      const mailOptions = {
        from: `"${process.env.APP_NAME || 'Your App'}" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to: email,
        subject: 'Password Reset Request',
        html: this.getPasswordResetEmailTemplate(resetUrl, firstName),
      }

      const info = await this.transporter.sendMail(mailOptions)
      console.log('Email sent: ' + info.response)
      // this.logger.log('sendPasswordResetEmail', `Password reset email sent to ${email}. Message ID: ${info.messageId}`)
      return true
    } catch (error) {
      this.logger.error('sendPasswordResetEmail', `Failed to send password reset email to ${email}`, error)
      return false
    }
  }

  private getPasswordResetEmailTemplate(resetUrl: string, firstName?: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset</title>
          <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background-color: #f8f9fa; padding: 20px; text-align: center; }
              .content { padding: 20px; }
              .button { display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 4px; margin: 20px 0; }
              .footer { background-color: #f8f9fa; padding: 20px; text-align: center; font-size: 14px; color: #666; }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>Password Reset Request</h1>
              </div>
              <div class="content">
                  <p>Hello${firstName ? ` ${firstName}` : ''},</p>
                  
                  <p>We received a request to reset your password. If you didn't make this request, you can safely ignore this email.</p>
                  
                  <p>To reset your password, click the button below:</p>
                  
                  <a href="${resetUrl}" class="button">Reset Password</a>
                  
                  <p>Or copy and paste this link into your browser:</p>
                  <p><a href="${resetUrl}">${resetUrl}</a></p>
                  
                  <p><strong>This link will expire in 1 hour for security reasons.</strong></p>
                  
                  <p>If you have any questions, please contact our support team.</p>
                  
                  <p>Best regards,<br>The ${process.env.APP_NAME || 'Your App'} Team</p>
              </div>
              <div class="footer">
                  <p>This is an automated message. Please do not reply to this email.</p>
              </div>
          </div>
      </body>
      </html>
    `
  }
  async sendContactUsEmail(params): Promise<boolean> {
    try {
      const mailOptions = {
        from: `"${process.env.APP_NAME || 'Your App'}" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to: 'jenifernoblegracy@gmail.com', // process.env.CONTACT_US_EMAIL || 'support@wlspy.com', // receiver email
        subject: params.subject || 'New Contact Us Message',
        html: `
        <h3>New Contact Us Request</h3>
        <p><strong>Name:</strong> ${params.name}</p>
        <p><strong>Email:</strong> ${params.email}</p>
        <p><strong>Subject:</strong> ${params.subject}</p>
        <p><strong>Message:</strong></p>
        <p>${params.message}</p>
      `,
      }

      const info = await this.transporter.sendMail(mailOptions)
      // this.logger.log('sendContactUsEmail', `Contact Us email sent from ${email}. Message ID: ${info.messageId}`)
      return true
    } catch (error) {
      // this.logger.error('sendContactUsEmail', `Failed to send contact email from ${email}`, error)
      return false
    }
  }
}
