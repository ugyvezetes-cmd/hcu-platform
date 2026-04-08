import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistryService } from './registry.service';
import { RegistryController } from './registry.controller';
import { Project } from '../projects/entities/project.entity';
import { HCUUnit } from '../hcu/entities/hcu-unit.entity';
import { Methodology } from './entities/methodology.entity';
import { Document } from './entities/document.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Project, HCUUnit, Methodology, Document]),
  ],
  controllers: [RegistryController],
  providers: [RegistryService],
  exports: [RegistryService],
})
export class RegistryModule {}
