import { Body, Controller, Param, Post, Put, Req, Res, UseGuards } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { AuthService } from './auth.service';
import { GetUser } from './decorator';
import { JwtGuard } from './guard';
import type { Response } from "express";
import { LogInDto, ChangePasswordDto, ForgotPasswordDto, ChangeForgottenPasswordDto, SetFirstTimePassword } from './dto';
import type { Request } from 'express';
import { Throttle } from '@nestjs/throttler';

// Strict limit for unauthenticated, brute-forceable endpoints: 10 requests/minute per IP.
const AUTH_THROTTLE = { default: { limit: 10, ttl: 60_000 } };

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    @Throttle(AUTH_THROTTLE)
    @Post('login')
    logIn(@Body() dto: LogInDto, @Res({ passthrough: true }) res: Response, @Req() req: Request) {
        return this.authService.logIn(dto, res, req);
    }

    @UseGuards(JwtGuard)
    @Post("logout")
    logout(@Res({ passthrough: true }) res: Response, @Req() req: Request, @GetUser() user: User) {
        return this.authService.logout(res, req, user);
    }

    @Throttle(AUTH_THROTTLE)
    @Put('set-first-password/:token')
    setFirstTimePassword(@Body() dto: SetFirstTimePassword, @Param('token') token: string) {
        return this.authService.setFirstTimePassword(dto, token);
    }
    
    @UseGuards(JwtGuard)
    @Put('change-password')
    changePassword(@GetUser() user: User, @Body() dto: ChangePasswordDto, @Req() req: Request) {
        return this.authService.changePassword(user, dto, req);
    }

    @Throttle(AUTH_THROTTLE)
    @Post('forgot-password')
    sendForgotPasswordEmail(@Body() dto: ForgotPasswordDto, @Req() req: Request) {
        return this.authService.sendForgotPasswordEmail(dto, req);
    }

    @Throttle(AUTH_THROTTLE)
    @Put('reset-password/:token')
    changeForgottenPassword(@Body() dto: ChangeForgottenPasswordDto, @Param('token') token: string, @Req() req: Request) {
        return this.authService.changeForgottenPassword(token, dto, req);
    }
}
