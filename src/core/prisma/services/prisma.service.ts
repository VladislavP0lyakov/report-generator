import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { ConfigData } from '../../config/load-env';

@Injectable()
export default class PrismaService
  extends PrismaClient
  implements OnModuleInit
{
  constructor(configService: ConfigService<ConfigData, true>) {
    const connectionString = configService.get<string>('postgresUrl');

    const url = new URL(connectionString);
    const schema = url.searchParams.get('schema') ?? undefined;

    const pool = new Pool({ connectionString });

    const adapter = new PrismaPg(pool, { schema });

    super({
      adapter,
    });
  }
  async onModuleInit(): Promise<void> {
    await this.$connect();
    await this.$queryRaw`SELECT 1`;
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
