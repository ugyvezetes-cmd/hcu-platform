import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { ProjectsModule } from './projects/projects.module';
import { HCUModule } from './hcu/hcu.module';
import { VerificationModule } from './verification/verification.module';
import { ApportModule } from './apport/apport.module';
import { RegistryModule } from './registry/registry.module';
import { ReportingModule } from './reporting/reporting.module';
import { NotificationsModule } from './notifications/notifications.module';
import { CertificatesModule } from './certificates/certificates.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      database: process.env.DB_NAME || 'hcu_platform',
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV !== 'production',
      logging: process.env.NODE_ENV === 'development',
    }),
    ProjectsModule,
    HCUModule,
    VerificationModule,
    ApportModule,
    RegistryModule,
    ReportingModule,
    NotificationsModule,
    CertificatesModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
