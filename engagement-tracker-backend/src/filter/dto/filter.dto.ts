import { Type } from "class-transformer";
import { IsDate, IsEnum, IsOptional, IsString } from "class-validator";
import { EngagementStatus } from "../../../generated/prisma/client";
import { Trim } from "../../decorator";

export class FilterDto {
    @IsOptional()
    @IsString()
    @Trim()
    programId?: string;

    @IsOptional()
    @IsString()
    @Trim()
    categoryId?: string;

    @IsOptional()
    @IsEnum(EngagementStatus)
    status?: EngagementStatus;

    @IsOptional()
    @IsString()
    @Trim()
    organizationId?: string;

    @IsOptional()
    @IsString()
    @Trim()
    contactId?: string;

    @IsOptional()
    @IsString()
    @Trim()
    createdById?: string;

    @IsOptional()
    @IsString()
    @Trim()
    venueCounty?: string;

    @IsOptional()
    @IsString()
    @Trim()
    venueState?: string;

    @IsOptional()
    @IsString()
    @Trim()
    venueCity?: string;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    dateFrom?: Date;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    dateTo?: Date;

    @IsOptional()
    @IsString()
    @Trim()
    search?: string;
}
