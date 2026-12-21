import { Transform } from "class-transformer";
import { IsBoolean, IsOptional, IsString } from "class-validator";
import { Trim } from "../../decorator";

export class OrganizationFilterDto {
    @IsOptional()
    @IsString()
    @Trim()
    industryId?: string;

    @IsOptional()
    @IsString()
    @Trim()
    state?: string;

    @IsOptional()
    @IsString()
    @Trim()
    city?: string;

    @IsOptional()
    @IsString()
    @Trim()
    county?: string;

    @IsOptional()
    @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @IsString()
    @Trim()
    search?: string;
}
