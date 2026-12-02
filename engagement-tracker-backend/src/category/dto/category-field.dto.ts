import { IsArray, IsBoolean, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { FieldInputType } from "generated/prisma/enums";
import { Trim } from "src/decorator";

export class CategoryFieldDto {
    @IsString()
    @IsNotEmpty()
    @Trim()
    label!: string;

    @IsString()
    @IsNotEmpty()
    @Trim()
    key!: string;

    @IsEnum(FieldInputType)
    inputType!: FieldInputType;

    @IsOptional()
    @IsBoolean()
    required?: boolean;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    options?: string[];

    @IsOptional()
    @IsInt()
    order?: number;
}
