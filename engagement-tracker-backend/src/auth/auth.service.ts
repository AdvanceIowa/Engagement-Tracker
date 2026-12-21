import { BadRequestException, ForbiddenException, Injectable, InternalServerErrorException, NotAcceptableException, UnauthorizedException } from '@nestjs/common';
import { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { ChangeForgottenPasswordDto, ChangePasswordDto, ForgotPasswordDto, LogInDto, SetFirstTimePassword } from './dto';
import * as argon from "argon2";
import { COOKIE_OPTIONS } from '../reusable';
import { ConfigService } from '@nestjs/config';
import { JsonWebTokenError, JwtService, TokenExpiredError } from "@nestjs/jwt";
import { User } from '../../generated/prisma/client';
import { EmailService } from '../email/email.service';
import { UserService } from '../user/user.service';
import { Request } from 'express';
import { AuditService } from '../audit/audit.service';

const RESET_PASSWORD_EXPIRES_MS = "10m";

@Injectable()
export class AuthService {
    constructor(private prisma: PrismaService, private config: ConfigService, private jwt: JwtService, private sendEmail: EmailService, private user: UserService, private audit: AuditService) {}

    async logIn(dto: LogInDto, res: Response, req?: Request) {
        const user = await this.prisma.user.findFirst({ where: { email: { equals: dto.email, mode: 'insensitive' }, deletedAt: undefined } });
        if(user?.password === null) throw new ForbiddenException("You haven't set your password yet, check your email")
        
        if(user?.deletedAt) throw new UnauthorizedException({ message: "Your account is not active, contact an administrator", code: "UNACTIVE" });
        if(!user) throw new ForbiddenException("Invalid credentials");
        
        const verifyPass = await argon.verify(user.password as string, dto.password);
        if(!verifyPass) throw new ForbiddenException("Invalid credentials");
        const { access_token } = await this.signToken(user.id, user.email);

        res.cookie("access_token", access_token, COOKIE_OPTIONS);
        await this.audit.log({
            action: 'USER_LOGGED_IN',
            actorId: user.id,
            ipAddress: req?.ip,
            userAgent: req?.get('user-agent')
        });

        return { message: "Logged in successfully" }
    }

    async logout(res: Response, req: Request, user: User) {
        res.clearCookie("access_token", COOKIE_OPTIONS);
        await this.audit.log({
                action: 'USER_LOGGED_OUT',
                actorId: user.id,
                ipAddress: req?.ip,
                userAgent: req?.get('user-agent')
        });
        return { message: "Logged out successfully" };
 }

    async setFirstTimePassword(dto: SetFirstTimePassword, token: string) {
        const userToken = await this.prisma.invitationToken.findFirst({ where: { token }, include: { user: true } });

        if(userToken?.user.password) throw new ForbiddenException("Password already set");
        if(!userToken) throw new ForbiddenException("Invalid token");
        if(userToken.expiresAt.getTime() < Date.now()) {
            try {
                await this.prisma.invitationToken.delete({ where: { id: userToken.id } });
                await this.user.generateToken(userToken.user.id, userToken.user.email, userToken.user.firstName, userToken.user.lastName);
            } catch (error) {
                if (error instanceof BadRequestException) throw error;
                throw new InternalServerErrorException("An unexpected error occurred during user creation");
            }
            throw new ForbiddenException("Expired link, we have sent you a new link")
        };

        if(dto.confirmPassword !== dto.password) throw new ForbiddenException("Passwords must match");
        
        const hash = await argon.hash(dto.password);

        await this.prisma.user.update({ where: { id: userToken.userId }, data: { password: hash }});
        return { messsage: "Password set successfully" };
    }

    async changePassword(loggedUser: User, dto: ChangePasswordDto, req: Request) {
        if(dto.newPassword !== dto.newPasswordConfirmation) throw new NotAcceptableException("Passwords do not match.");
        const user = await this.prisma.user.findFirst({ where: { id: loggedUser.id } });
        if(!user) throw new ForbiddenException("Unable to process password change");

        const verifyCurrentPass = await argon.verify(user.password as string, dto.currentPassword);
        if(!verifyCurrentPass) throw new BadRequestException("Current password is incorrect");

        const verifyPasswordsNotTheSame = await argon.verify(user.password as string, dto.newPassword);
        if(verifyPasswordsNotTheSame) throw new BadRequestException("New password must be different from your current password")

        try {
            const hash = await argon.hash(dto.newPassword);
                await this.prisma.user.update({ where: { id: loggedUser.id }, data: { password: hash } });

                await this.audit.log({
                    action: 'USER_PASSWORD_CHANGED',
                    actorId: loggedUser.id,
                    ipAddress: req?.ip,
                    userAgent: req?.get('user-agent')
                })
            return { message: "Password updated successfully"}
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException("Failed to update password");
        }
    }

    async sendForgotPasswordEmail(dto: ForgotPasswordDto, req?: Request) {
        const user = await this.prisma.user.findFirst({ where: { email: { equals: dto.email, mode: 'insensitive' } }, include: { token: true } });
        if(!user) {
            return { message: "If an account exists, a reset link has been sent" }
        };
        if (user.deletedAt) {
            return {
                message: "If an account exists, a reset link has been sent"
            };
        };
        if(user?.password === null) throw new ForbiddenException("You haven't set your password yet, check your email")
        if(user.token) {
            await this.prisma.forgotPasswordToken.delete({ where: { id: user.token.id } })
        }
        const token = await this.forgotPassToken(user.id, user.email);
        const expiresAt = new Date(Date.now() + 600000);

        let tokenId;
        try {
            const savedToken = await this.prisma.forgotPasswordToken.create({ data: {
                userId: user.id,
                token,
                expiresAt
            }});

            tokenId = savedToken.id;
        } catch(error) {
            console.error(error);
        }
        try {
            await this.sendEmail.sendForgotPasswordEmail(token, user.email);
            await this.audit.log({
                action: 'PASSWORD_RESET_REQUESTED',
                actorId: user.id,
                ipAddress: req?.ip,
                userAgent: req?.get('user-agent')
            });
        } catch (error) {
            await this.prisma.forgotPasswordToken.delete({ where: { id: tokenId } });
        }
        return { message: "If an account exists, a reset link has been sent to your email" };
    }

    async changeForgottenPassword(token: string, dto: ChangeForgottenPasswordDto, req: Request) {
        if(dto.newPassword !== dto.newPasswordConfirmation) throw new BadRequestException("Passwords don't match");

        try {
            const payload = await this.jwt.verifyAsync(token, {
                secret: this.config.getOrThrow('JWT_SECRET')
            });

            const user = await this.prisma.user.findFirst({ where: { id: payload.sub } });
            if (!user) throw new ForbiddenException("Invalid token");

            const resetToken = await this.prisma.forgotPasswordToken.findFirst({ where: { userId: payload.sub }});
            if(!resetToken || resetToken.token !== token) throw new ForbiddenException("Invalid token");

            const hash = await argon.hash(dto.newPassword);
            const samePassword = await argon.verify(user.password as string, dto.newPassword);

            if (samePassword) throw new BadRequestException("New password must be different from your current password");
            await this.prisma.$transaction(async (tx) => {
                await tx.user.update({ where: { id: payload.sub }, data: {
                    password: hash
                } });
                await tx.forgotPasswordToken.delete({ where: { userId: payload.sub } });
            });
            
            await this.audit.log({
                action: 'PASSWORD_RESET_COMPLETED',
                actorId: payload.sub,
                ipAddress: req?.ip,
                userAgent: req?.get('user-agent')
            })

            return { message: "Password changed successfully" }
        } catch (error) {
            if(error instanceof JsonWebTokenError || error instanceof TokenExpiredError) {
                throw new ForbiddenException("Invalid or expired token");
            }
            throw error;
        }
    }

    async forgotPassToken(userId: string, email: string) {
        const payload = {
            sub: userId,
            email
        };
        const secret = this.config.get("JWT_SECRET");

        const token = await this.jwt.signAsync(payload, { expiresIn: RESET_PASSWORD_EXPIRES_MS, secret});
        
        return token;
    }

    async signToken(userId: string, email: string): Promise<{access_token: string}> {
        const payload = {
            sub: userId,
            email
        };
        const secret = this.config.getOrThrow<string>("JWT_SECRET");

        const access_token = await this.jwt.signAsync(payload, { expiresIn: "7d", secret});
        return { access_token };
    }
}
