import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Trim } from "../../decorator";

export class OrganizationDto {
    @IsString()
    @IsNotEmpty()
    @Trim()
    name!: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    industryId?: string

    @IsOptional()
    @IsString()
    @Trim()
    website?: string;

    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @Trim()
    phone?: string;

    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @Trim()
    address?: string;

    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @Trim()
    city?: string;

    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @Trim()
    state?: string;

    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @Trim()
    zipCode?: string;

    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @Trim()
    county?: string;

    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @Trim()
    notes?: string;
}

export class UpdateOrganizationDto extends OrganizationDto {
    
}