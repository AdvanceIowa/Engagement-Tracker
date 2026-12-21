import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Lowercase, Trim } from "../../decorator";

export class ContactDto {
    @IsString()
    @IsNotEmpty()
    @Trim()
    firstName!: string;

    @IsString()
    @IsNotEmpty()
    @Trim()
    lastName!: string;
    
    @IsString()
    @IsOptional()
    @Trim()
    title?: string;

    @IsEmail()
    @IsOptional()
    @Trim()
    @Lowercase()
    email?: string;

    @IsString()
    @IsOptional()
    @Trim()
    phone?: string;

    @IsString()
    @IsNotEmpty()
    organizationId!: string;
}