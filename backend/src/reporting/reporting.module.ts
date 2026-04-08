import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportingService } from './reporting.service';
import { ReportingController } from './reporting.controller';
import { Project } from '../projects/entities/project.entity';
import { HCUUnit } from '../hcu/entities/hcu-unit.entity';
import { AuditTrail } from './entities/audit-trail.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Project, HCUUnit, AuditTrail])],
  controllers: [ReportingController],
  providers: [ReportingService],
  exports: [ReportingService],
})
export class ReportingModule {}
