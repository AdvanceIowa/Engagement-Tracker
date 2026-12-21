import { Transform } from "class-transformer";
import { IsBoolean, IsOptional, IsString } from "class-validator";
import { Trim } from "../../decorator";

export class IndustryFilterDto {
    @IsOptional()
    @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @IsString()
    @Trim()
    search?: string;
}
