export default function loadEnv() {
  return {
    adminPanelHost: process.env.ADMIN_PANEL_HOST || '',

    postgresUrl: process.env.DATABASE_URL || '',

    s3Endpoint: process.env.S3_ENDPOINT || '',
    s3AccessKey: process.env.S3_ACCESS_KEY || '',
    s3SecretKey: process.env.S3_SECRET_KEY || '',
    s3TemplatesBucket: process.env.S3_TEMPLATES_BUCKET || '',
    s3ReportBucket: process.env.S3_REPORT_BUCKET || '',

    redisHost: process.env.REDIS_HOST || '',
    redisPort: process.env.REDIS_PORT || '',

    browserUrl: process.env.BROWSER_URL || '',
  };
}

export type ConfigData = ReturnType<typeof loadEnv>;
