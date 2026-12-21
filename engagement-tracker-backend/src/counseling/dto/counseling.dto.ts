import { IsNotEmpty, IsString } from "class-validator"
import { Trim } from "../../decorator/trim.decorator"

export class CounselingDto {
    @IsString()
    @Trim()
    @IsNotEmpty()
    name!: string
}
