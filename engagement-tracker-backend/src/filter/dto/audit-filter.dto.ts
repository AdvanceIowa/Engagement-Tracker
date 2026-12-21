import { Type } from "class-transformer";
import { IsDate, IsIn, IsOptional, IsString } from "class-validator";
import { AuditActions } from "../../audit/mongodb/audit.schema";
import { Trim } from "../../decorator";

export class AuditFilterDto {
    @IsOptional()
    @IsString()
    @Trim()
    actorId?: string;

    @IsOptional()
    @IsIn(AuditActions)
    action?: string;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    dateFrom?: Date;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    dateTo?: Date;
}
