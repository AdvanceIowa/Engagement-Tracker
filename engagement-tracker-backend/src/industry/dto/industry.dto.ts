import { IsNotEmpty, IsString } from "class-validator";
import { Trim } from "src/decorator";

export class IndustryDto {
    @IsString()
    @IsNotEmpty()
    @Trim()
    name!: string;
}
