import { Transform } from "class-transformer";
import { IsBoolean, IsEnum, IsOptional, IsString } from "class-validator";
import { UserRole } from "../../../generated/prisma/enums";
import { Trim } from "../../decorator";

export class UserFilterDto {
    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @IsOptional()
    @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @IsString()
    @Trim()
    search?: string;
}
