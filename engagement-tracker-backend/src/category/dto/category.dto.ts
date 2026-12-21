import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Trim } from "../../decorator";

export class CategoryDto {
    @IsString()
    @IsNotEmpty()
    @Trim()
    key!: string;

    @IsString()
    @IsNotEmpty()
    @Trim()
    name!: string;

    @IsOptional()
    @IsString()
    @Trim()
    description?: string;
}
