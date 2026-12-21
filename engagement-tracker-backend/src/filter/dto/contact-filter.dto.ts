import { Transform } from "class-transformer";
import { IsBoolean, IsOptional, IsString } from "class-validator";
import { Trim } from "../../decorator";

export class ContactFilterDto {
    @IsOptional()
    @IsString()
    @Trim()
    organizationId?: string;

    @IsOptional()
    @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @IsString()
    @Trim()
    search?: string;
}
