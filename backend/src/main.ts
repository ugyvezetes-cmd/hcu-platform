import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Enable CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('HCU Platform API')
    .setDescription(
      'Hungarian Carbon Unit (HCU) carbon credit certification system',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addTag('Projects', 'Project management endpoints')
    .addTag('HCU Units', 'HCU issuance and transfer endpoints')
    .addTag('Verifications', 'Verification workflow endpoints')
    .addTag('Apport', 'Asset apport (contribution) endpoints')
    .addTag('Public Registry', 'Public registry search and statistics')
    .addTag('Reporting', 'Admin reporting and audit endpoints')
    .addTag('Notifications', 'Webhook subscription management')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`HCU Platform API running on http://localhost:${port}`);
  console.log(`Swagger documentation available at http://localhost:${port}/api/docs`);
}

bootstrap();
