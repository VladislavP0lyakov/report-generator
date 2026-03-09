import { Module } from '@nestjs/common';
import S3ServiceAbstract from './services/s3.service.abstract';
import S3MinioService from './services/s3.minio.service';

@Module({
  providers: [
    {
      provide: S3ServiceAbstract,
      useClass: S3MinioService,
    },
  ],
  exports: [S3ServiceAbstract],
})
export class S3Module {}
