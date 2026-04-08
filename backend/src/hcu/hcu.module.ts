import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HCUService } from './hcu.service';
import { HCUController } from './hcu.controller';
import { HCUUnit } from './entities/hcu-unit.entity';
import { Transaction } from './entities/transaction.entity';
import { BufferPool } from './entities/buffer-pool.entity';

@Module({
  imports: [TypeOrmModule.forFeature([HCUUnit, Transaction, BufferPool])],
  controllers: [HCUController],
  providers: [HCUService],
  exports: [HCUService],
})
export class HCUModule {}
