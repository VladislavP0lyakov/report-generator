import { ConfigService } from '@nestjs/config';
import S3MinioServiceAbstract, {
  S3OperationArgs,
  PutObjectArgs,
} from './s3.service.abstract';
import { ConfigData } from 'src/core/config/load-env';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { NotFound, S3 } from '@aws-sdk/client-s3';

@Injectable()
export default class S3MinioService
  implements S3MinioServiceAbstract, OnModuleInit
{
  private s3Client: S3;
  constructor(private readonly configService: ConfigService<ConfigData, true>) {
    this.s3Client = new S3({
      credentials: {
        accessKeyId: this.configService.get('s3AccessKey'),
        secretAccessKey: this.configService.get('s3SecretKey'),
      },
      endpoint: this.configService.get('s3Endpoint'),
      forcePathStyle: true,
      region: 'us-east-1',
    });
  }

  async onModuleInit(): Promise<void> {
    const buckets = [
      this.configService.get<string>('s3TemplatesBucket'),
      this.configService.get<string>('s3ReportBucket'),
    ];

    const listBuckets = await this.s3Client.listBuckets();

    const currentS3Buckets = (listBuckets.Buckets ?? []).map(
      (item) => item.Name || '',
    );

    const notFoundBuckets = buckets.filter(
      (item) => !currentS3Buckets?.includes(item),
    );

    const createBucketPromises = notFoundBuckets.map((bucket) =>
      this.s3Client.createBucket({
        Bucket: bucket,
        ACL: 'authenticated-read',
      }),
    );

    await Promise.all(createBucketPromises);
  }

  async putObject({
    buffer,
    mimetype,
    key,
    bucket,
  }: PutObjectArgs): Promise<void> {
    await this.s3Client.putObject({
      Body: buffer,
      Bucket: bucket,
      ContentType: mimetype,
      ACL: 'authenticated-read',
      Key: key,
    });
  }

  async deleteObject({ key, bucket }: S3OperationArgs): Promise<void> {
    await this.s3Client.deleteObject({
      Bucket: bucket,
      Key: key,
    });
  }

  async getObject({
    key,
    bucket,
  }: S3OperationArgs): Promise<Uint8Array<ArrayBufferLike> | null> {
    const file = await this.s3Client
      .getObject({
        Key: key,
        Bucket: bucket,
      })
      .catch((err) => {
        if (err instanceof NotFound) {
          return undefined;
        }
      });

    return (file && file.Body?.transformToByteArray()) ?? null;
  }
}
