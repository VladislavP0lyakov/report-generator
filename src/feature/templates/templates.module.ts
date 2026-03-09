import { Module } from '@nestjs/common';
import { TemplatesController } from './controllers/templates.controller';
import TemplatesServiceAbstract from './services/templates.service.abstract';
import TemplatesService from './services/templates.service';
import TemplatesRepositoryAbstract from './repositories/templates.repository.abstract';
import TemplatesRepository from './repositories/templates.repository';
import { S3Module } from 'src/core/s3/s3.module';
import { PrismaModule } from 'src/core/prisma/prisma.module';

@Module({
  imports: [S3Module, PrismaModule],
  controllers: [TemplatesController],
  providers: [
    {
      provide: TemplatesServiceAbstract,
      useClass: TemplatesService,
    },
    {
      provide: TemplatesRepositoryAbstract,
      useClass: TemplatesRepository,
    },
  ],
  exports: [TemplatesRepositoryAbstract],
})
export class TemplatesModule {}
