import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { CategoryFieldService } from './category-field.service';
import { CategoryFieldController } from './category-field.controller';
import { AuditModule } from 'src/audit/audit.module';

@Module({
    imports: [AuditModule],
    providers: [CategoryService, CategoryFieldService],
    controllers: [CategoryController, CategoryFieldController],
})
export class CategoryModule {}
