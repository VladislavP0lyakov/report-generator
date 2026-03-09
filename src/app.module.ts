import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { PrismaModule } from './core/prisma/prisma.module';
import { ReportsModule } from './feature/reports/reports.module';
import loadEnv from './core/config/load-env';
import { TemplatesModule } from './feature/templates/templates.module';
import { S3Module } from './core/s3/s3.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
      load: [loadEnv],
    }),
    PrismaModule,
    S3Module,
    ReportsModule,
    TemplatesModule,
  ],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
