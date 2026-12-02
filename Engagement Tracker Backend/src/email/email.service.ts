import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from "resend";

@Injectable()
export class EmailService {
    private readonly resend: Resend;
    constructor(private config: ConfigService) {
        this.resend = new Resend(this.config.get("RESEND_API_KEY"));
    }

    async sendWelcomingEmail(email: string, name: string) {
    try {
        await this.resend.emails.send({
            from: 'onboarding@resend.dev',
            to: "angelsfeliz@hotmail.com",
            subject: 'Welcome to the Advance Iowa Engagement Tracking System',
            html: `
                <div style="font-family: Arial, sans-serif; max-width:600px; margin:0 auto;">
                    <h2>Welcome, ${name}!</h2>

                    <p>
                        Your account has been successfully created for the
                        <strong>Advance Iowa Engagement Tracking System</strong>.
                    </p>

                    <p>
                        You can now securely sign in to record and manage:
                    </p>

                    <ul>
                        <li>Business Assistance engagements</li>
                        <li>Organizational engagements</li>
                        <li>Speaking engagements</li>
                    </ul>

                    <p>
                        Thank you for supporting Advance Iowa's outreach and reporting efforts.
                    </p>

                    <hr>

                    <p style="color:#666;font-size:12px;">
                        Advance Iowa<br>
                        University of Northern Iowa
                    </p>
                </div>
            `,
        });
    } catch (error) {
        console.error(error);
    }
    }

    async sendInvitationEmail(email: string, firstName: string, lastName, token: string) {
        try {
            const invitationUrl = `${this.config.get('FRONTEND_URL')}/set-password?token=${token}`;

            await this.resend.emails.send({
                from: 'onboarding@resend.dev',
                to: "angelsfeliz@hotmail.com",
                subject: 'You have been invited to Advance Iowa Engagement Tracking System',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width:600px; margin:0 auto;">
                        <h2>Welcome, ${firstName} ${lastName}!</h2>

                        <p>
                            An administrator has created an account for you in the
                            <strong>Advance Iowa Engagement Tracking System</strong>.
                        </p>

                        <p>
                            To activate your account, click the button below and create your password.
                        </p>

                        <p style="margin:30px 0;">
                            <a
                                href="${invitationUrl}"
                                style="
                                    background:#1f5fbf;
                                    color:white;
                                    text-decoration:none;
                                    padding:12px 24px;
                                    border-radius:6px;
                                    display:inline-block;
                                "
                            >
                                Set Your Password
                            </a>
                        </p>

                        <p>
                            This invitation link will expire in <strong>24 hours</strong>.
                        </p>

                        <p>
                            If you were not expecting this invitation, you can safely ignore this email.
                        </p>

                        <hr>

                        <p style="font-size:12px;color:#666;">
                            Advance Iowa<br>
                            University of Northern Iowa
                        </p>

                        <p>
                            If the button doesn't work, copy and paste the following link into your browser:
                        </p>

                        <a href="${invitationUrl}">${invitationUrl}</a>
                    </div>
                `,
            });
        } catch (error) {
            console.error(error);
        }
    }

    async sendForgotPasswordEmail(token: string, email: string) {
        try {
            await this.resend.emails.send({
                from: 'onboarding@resend.dev',
                to: "angelsfeliz@hotmail.com",
                subject: 'Reset Your Password',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width:600px; margin:0 auto;">
                        <h2>Password Reset Request</h2>

                        <p>
                            We received a request to reset the password for your
                            <strong>Advance Iowa Engagement Tracking System</strong>
                            account.
                        </p>

                        <p>
                            Click the button below to create a new password.
                        </p>

                        <p style="margin:30px 0;">
                            <a
                                href="${this.config.get('RESET_PASSWORD_URL')}/${token}"
                                style="
                                    background:#1f5fbf;
                                    color:white;
                                    text-decoration:none;
                                    padding:12px 24px;
                                    border-radius:6px;
                                    display:inline-block;
                                "
                            >
                                Reset Password
                            </a>
                        </p>

                        <p>
                            This link will expire in <strong>10 minutes</strong>.
                        </p>

                        <p>
                            If you did not request a password reset, you can safely ignore this email.
                        </p>

                        <hr>

                        <p style="font-size:12px;color:#666;">
                            Advance Iowa<br>
                            University of Northern Iowa
                        </p>

                        <p>
                            If the button doesn't work, copy and paste the following link into your browser:
                        </p>

                        <a href="${this.config.get('RESET_PASSWORD_URL')}/${token}">
                            ${this.config.get('RESET_PASSWORD_URL')}/${token}
                        </a>
                    </div>
                `,
            });
        } catch (error) {
            console.error(error);
        }
    }

    async sendOnRestoreAccountEmail(email: string) {
    try {
        await this.resend.emails.send({
            from: 'onboarding@resend.dev',
            to: "angelsfeliz@hotmail.com",
            subject: 'Your account has been restored',
            html: `
                <div style="font-family: Arial, sans-serif; max-width:600px; margin:0 auto;">
                    <h2>Your Account Has Been Restored</h2>

                    <p>
                        Your account for the
                        <strong>Advance Iowa Engagement Tracking System</strong>
                        has been successfully restored.
                    </p>

                    <p>
                        You may now sign in and continue managing engagement records as usual.
                    </p>

                    <p>
                        If you believe this action was made in error or you experience any issues accessing your account, please contact your system administrator.
                    </p>

                    <hr>

                    <p style="font-size:12px;color:#666;">
                        Advance Iowa<br>
                        University of Northern Iowa
                    </p>
                </div>
            `,
        });
    } catch (error) {
        console.error(error);
    }
    }
}