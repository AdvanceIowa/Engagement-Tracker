import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "../../prisma/prisma.service";
import { Request } from "express";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    constructor(config: ConfigService, private prisma: PrismaService) {
        super({
            jwtFromRequest: ExtractJwt.fromExtractors([
                (req: Request) => req?.cookies?.access_token
            ]),
            secretOrKey: config.getOrThrow<string>("JWT_SECRET")
        });
    }

    async validate(payload: { sub: string, email: string }) {
        const user = await this.prisma.user.findUnique({ where: { id: payload.sub }, omit: { password: true } });

        if(!user || user.deletedAt) throw new UnauthorizedException();
        return user;
    }
}