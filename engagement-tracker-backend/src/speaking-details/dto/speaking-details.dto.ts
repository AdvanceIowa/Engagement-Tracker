import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";
import { Trim } from "../../decorator";

export class SpeakingDetailsDto {
    @IsString()
    @IsNotEmpty()
    engagementId!: string;

    @IsString()
    @IsNotEmpty()
    @Trim()
    presentationName!: string;

    @IsOptional()
    @IsBoolean()
    isVirtual?: boolean;

    @IsOptional()
    @IsInt()
    @Min(0)
    studentParticipants?: number;

    @IsOptional()
    @IsInt()
    @Min(0)
    nonStudentParticipants?: number;
}
