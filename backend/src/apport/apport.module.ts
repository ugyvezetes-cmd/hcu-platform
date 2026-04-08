import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApportService } from './apport.service';
import { ApportController } from './apport.controller';
import { ApportRecord } from './entities/apport-record.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ApportRecord])],
  controllers: [ApportController],
  providers: [ApportService],
  exports: [ApportService],
})
export class ApportModule {}
