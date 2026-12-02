import { IsInt, IsNotEmpty, IsString, Min } from "class-validator";

export class BusinessAssistanceDetailsDto {
    @IsString()
    @IsNotEmpty()
    engagementId!: string;

    @IsInt()
    @Min(0)
    fullTimeEmployeeCount!: number;

    @IsInt()
    @Min(0)
    partTimeEmployeeCount!: number;
}
