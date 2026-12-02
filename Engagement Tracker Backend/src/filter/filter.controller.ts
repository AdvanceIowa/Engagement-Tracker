import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtGuard } from 'src/auth/guard';
import { AdminGuard } from 'src/user/guard/admin.guard';
import { FilterService } from './filter.service';
import { AuditFilterDto, CategoryFilterDto, ContactFilterDto, FilterDto, IndustryFilterDto, OrganizationFilterDto, ProgramFilterDto, UserFilterDto } from './dto';

@UseGuards(JwtGuard)
@Controller('filters')
export class FilterController {
    constructor(private filterService: FilterService) {}

    @Get('engagements')
    filter(@Query() filters: FilterDto) {
        return this.filterService.filterEngagements(filters);
    }

    @UseGuards(AdminGuard)
    @Get('audits')
    filterAudits(@Query() filters: AuditFilterDto) {
        return this.filterService.filterAudits(filters);
    }

    @Get('contacts')
    filterContacts(@Query() filters: ContactFilterDto) {
        return this.filterService.filterContacts(filters);
    }

    @Get('organizations')
    filterOrganizations(@Query() filters: OrganizationFilterDto) {
        return this.filterService.filterOrganizations(filters);
    }

    @Get('programs')
    filterPrograms(@Query() filters: ProgramFilterDto) {
        return this.filterService.filterPrograms(filters);
    }

    @UseGuards(AdminGuard)
    @Get('users')
    filterUsers(@Query() filters: UserFilterDto) {
        return this.filterService.filterUsers(filters);
    }

    @Get('industries')
    filterIndustries(@Query() filters: IndustryFilterDto) {
        return this.filterService.filterIndustries(filters);
    }

    @Get('categories')
    filterCategories(@Query() filters: CategoryFilterDto) {
        return this.filterService.filterCategories(filters);
    }
}