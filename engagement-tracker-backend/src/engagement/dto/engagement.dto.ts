import { Type } from "class-transformer";
import { ArrayNotEmpty, IsArray, IsDate, IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { EngagementStatus } from "../../../generated/prisma/client";
import { Trim } from "../../decorator";

export class EngagementDto {
    @IsArray()
    @ArrayNotEmpty()
    @IsString({ each: true })
    programIds!: string[];

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    counselingIds?: string[];

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    facultyIds?: string[];

    @IsString()
    @IsNotEmpty()
    categoryId!: string;

    @IsEnum(EngagementStatus)
    status!: EngagementStatus;

    @IsDate()
    @Type(() => Date)
    date!: Date;

    @IsOptional()
    @IsString()
    @Trim()
    notes?: string;

    @IsOptional()
    @IsString()
    @Trim()
    venueAddress?: string;

    @IsOptional()
    @IsString()
    @Trim()
    venueCity?: string;

    @IsOptional()
    @IsString()
    @Trim()
    venueState?: string;

    @IsOptional()
    @IsString()
    @Trim()
    venueZipCode?: string;

    @IsOptional()
    @IsString()
    @Trim()
    venueCounty?: string;

    @IsString()
    @IsNotEmpty()
    organizationId!: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    contactIds?: string[];
}