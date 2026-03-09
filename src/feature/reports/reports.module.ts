import { Module } from '@nestjs/common';
import { ReportsController } from './controllers/rest/reports.controller';
import ReportsServiceAbstract from './services/reports.service.abstract';
import ReportsService from './services/reports.service';
import ReportsRepositoryAbstract from './repositories/reports.repository.abstract';
import ReportsRepository from './repositories/reports.repository';
import { PrismaModule } from 'src/core/prisma/prisma.module';
import { TemplatesModule } from '../templates/templates.module';
import { BullModule } from '@nestjs/bullmq';
import { ReportsProcessor } from './controllers/bull-mq/reports.processor';
import { ReportGeneratorModule } from 'src/shared/report-generator/report-generator.module';
import { S3Module } from 'src/core/s3/s3.module';
import ReportsGatewayAbstract from './controllers/ws/reports.gateway.abstract';
import { ReportsGateway } from './controllers/ws/reports.gateway';

@Module({
  imports: [
    PrismaModule,
    TemplatesModule,
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: Number(process.env.REDIS_PORT || 6379),
      },
    }),
    BullModule.registerQueue({
      name: 'report-generation',
    }),
    ReportGeneratorModule,
    S3Module,
  ],
  controllers: [ReportsController],
  providers: [
    {
      provide: ReportsServiceAbstract,
      useClass: ReportsService,
    },
    {
      provide: ReportsRepositoryAbstract,
      useClass: ReportsRepository,
    },
    {
      provide: ReportsGatewayAbstract,
      useClass: ReportsGateway,
    },
    ReportsProcessor,
  ],
})
export class ReportsModule {}
