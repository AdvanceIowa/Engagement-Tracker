import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { JwtModule } from "@nestjs/jwt";
import { JwtStrategy } from "./strategy/jwt.strategy";
import { UserModule } from "src/user/user.module";
import { EmailModule } from "src/email/email.module";
import { AuditModule } from "src/audit/audit.module";

@Module({
  imports: [ JwtModule.register({}), UserModule, EmailModule, AuditModule ],
  controllers: [ AuthController ],
  providers: [ AuthService, JwtStrategy ],
  exports: [AuthService]
})

export class AuthModule {}
