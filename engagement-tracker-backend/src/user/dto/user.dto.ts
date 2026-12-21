import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { UserRole } from "../../../generated/prisma/enums";
import { Lowercase, Trim } from "../../decorator";

export class UserDto {
    @IsString()
    @IsNotEmpty()
    @Trim()
    firstName!: string;

    @IsString()
    @IsNotEmpty()
    @Trim()
    lastName!: string;
    
    @IsEmail()
    @IsNotEmpty()
    @Trim()
    @Lowercase()
    email!: string;

    @IsString()
    @IsEnum(UserRole)
    role!: UserRole;
}

export class UpdateUserDto {
    @IsString()
    @IsOptional()
    @Trim()
    firstName?: string;

    @IsString()
    @IsOptional()
    @Trim()
    lastName?: string;
    
    @IsEmail()
    @IsOptional()
    @Trim()
    @Lowercase()
    email?: string;

    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;
}

/** What any signed-in user may change about their own account. Email and role are admin-only. */
export class UpdateProfileDto {
    @IsString()
    @IsOptional()
    @IsNotEmpty()
    @Trim()
    firstName?: string;

    @IsString()
    @IsOptional()
    @IsNotEmpty()
    @Trim()
    lastName?: string;
}
