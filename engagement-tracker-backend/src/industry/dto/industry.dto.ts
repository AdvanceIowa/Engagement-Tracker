import { IsNotEmpty, IsString } from "class-validator";
import { Trim } from "../../decorator";

export class IndustryDto {
    @IsString()
    @IsNotEmpty()
    @Trim()
    name!: string;
}
