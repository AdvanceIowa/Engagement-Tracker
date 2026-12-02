import { IsNotEmpty, IsString } from "class-validator";

export class OrganizationalDetailsDto {
    @IsString()
    @IsNotEmpty()
    engagementId!: string;
}
