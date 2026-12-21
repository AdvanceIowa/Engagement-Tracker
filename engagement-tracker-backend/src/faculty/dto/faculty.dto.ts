import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Trim } from "../../decorator";

export class FacultyDto {
    @IsString()
    @IsNotEmpty()
    @Trim()
    name!: string;

    @IsOptional()
    @IsEmail()
    @Trim()
    email?: string;

    @IsOptional()
    @IsString()
    @Trim()
    phone?: string;

    @IsString()
    @IsNotEmpty()
    @Trim()
    area!: string;
}

export class UpdateFacultyDto extends FacultyDto {

}
