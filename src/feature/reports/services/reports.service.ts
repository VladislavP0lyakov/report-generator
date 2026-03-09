import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import ReportsServiceAbstract from './reports.service.abstract';
import { Tags } from 'src/core/types/types';
import ReportsRepositoryAbstract from '../repositories/reports.repository.abstract';
import {
  ReportEntity,
  ReportTemplateEntity,
  ReportWithLaunchesEntity,
} from '../entities/entities';
import TemplatesRepositoryAbstract from 'src/feature/templates/repositories/templates.repository.abstract';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import ReportGeneratorFactory from 'src/shared/report-generator/report-generator.factory';
import S3ServiceAbstract from 'src/core/s3/services/s3.service.abstract';
import { ConfigService } from '@nestjs/config';
import { ConfigData } from 'src/core/config/load-env';
import { ReportState, S3Mimetypes } from 'src/core/constants/constants';
import GetReportsQueryDTO from '../dto/get-reports-query.dto';
import ReportsGatewayAbstract from '../controllers/ws/reports.gateway.abstract';

@Injectable()
export default class ReportsService implements ReportsServiceAbstract {
  constructor(
    private readonly reportsRepository: ReportsRepositoryAbstract,
    private readonly templatesRepository: TemplatesRepositoryAbstract,
    @InjectQueue('report-generation') private readonly reportQueue: Queue,
    private readonly reportGeneratorFactory: ReportGeneratorFactory,
    private readonly s3Service: S3ServiceAbstract,
    private readonly configService: ConfigService<ConfigData, true>,
    private readonly reportsGateway: ReportsGatewayAbstract,
  ) {}

  async create({
    data,
    templateUUIDs,
    userlogin,
  }: {
    data: Tags;
    templateUUIDs: string[];
    userlogin: string;
  }): Promise<ReportEntity> {
    const templates =
      await this.templatesRepository.getTemplateByUUIDs(templateUUIDs);

    const notFoundTemplates = templateUUIDs.filter(
      (uuid) => !templates.find((template) => template.uuid === uuid),
    );

    if (notFoundTemplates.length) {
      throw new BadRequestException(
        `Шаблоны не найдены: ${notFoundTemplates.join(',')}`,
      );
    }

    const { report, reportTemplates } = await this.reportsRepository.create({
      data,
      templateUUIDs,
      userlogin,
    });

    const jobs = reportTemplates.map((reportTemplate) =>
      this.reportQueue.add(
        'generate',
        {
          reportUUID: report.uuid,
          templateUUID: reportTemplate.templateId,
        },
        {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
        },
      ),
    );

    await Promise.all(jobs);

    return report;
  }

  private getGenerator(templateType: number) {
    switch (templateType) {
      case 1: {
        return this.reportGeneratorFactory.get(templateType);
      }
      case 2: {
        return this.reportGeneratorFactory.get(templateType);
      }
      default: {
        throw new Error('Неверный тип шаблона');
      }
    }
  }

  async generateReport({
    reportUUID,
    templateUUID,
  }: {
    reportUUID: string;
    templateUUID: string;
  }): Promise<void> {
    let report = await this.reportsRepository.getReportByUUID(reportUUID);
    const template =
      await this.templatesRepository.getTemplateByUUID(templateUUID);

    if (!report || !template) {
      throw new Error('Отчет или шаблон не найдены');
    }
    const reportTemplates = await this.reportsRepository.getReportTemplates(
      report.uuid,
    );

    try {
      const templateType = await this.templatesRepository.getTemplateTypeByID(
        template.typeId,
      );

      if (!templateType) {
        throw new Error('Ошибка при получении типа шаблона');
      }

      const file = await this.s3Service.getObject({
        key: `${template.uuid}_template.${templateType.nameInput.toLowerCase()}`,
        bucket: this.configService.get('s3TemplatesBucket'),
      });

      if (!file) {
        throw new Error('Файл шаблона не найден');
      }

      const generator = this.getGenerator(template.typeId);

      const reportBuffer = await generator
        .generate({
          file,
          data: report.data,
        })
        .catch(() => {
          throw new Error('Ошибка при генерации отчета');
        });

      const generatedReportTemplate = reportTemplates.find(
        (item) => item.templateId === template.uuid,
      );

      if (!generatedReportTemplate) {
        throw new Error('Ошибка при получении сгенерированного шаблона');
      }

      const s3Key = `${generatedReportTemplate.uuid}_report.${templateType.nameOutput.toLowerCase()}`;
      const reportsBucket = this.configService.get<string>('s3ReportBucket');

      await this.s3Service
        .putObject({
          key: s3Key,
          bucket: reportsBucket,
          buffer: reportBuffer as Buffer<ArrayBufferLike>,
          mimetype: S3Mimetypes[
            templateType.nameOutput.toLowerCase()
          ] as string,
        })
        .catch(() => {
          throw new Error('Ошибка при сохранении отчета');
        });

      await this.reportsRepository
        .changeReportTemplateGeneratedStatus(generatedReportTemplate.uuid, true)
        .catch(async () => {
          await this.s3Service.deleteObject({
            key: s3Key,
            bucket: reportsBucket,
          });
          throw new Error('Ошибка при изменении статуса генерации отчета');
        });

      generatedReportTemplate.generated = true;

      if (reportTemplates.every((item) => item.generated)) {
        report = await this.reportsRepository.changeReportState(
          report.uuid,
          ReportState.CREATED,
        );

        if (!report) {
          throw new Error('Ошибка при изменении статуса отчета');
        }

        this.reportsGateway.emitReportStatusUpdate({ report, reportTemplates });
      }
    } catch (err: unknown) {
      report = await this.reportsRepository.changeReportState(
        reportUUID,
        ReportState.FAILED,
      );
      this.reportsGateway.emitReportStatusUpdate({ report, reportTemplates });
      throw new Error(err as string);
    }
  }

  async getFullReportByUUID(uuid: string): Promise<{
    report: ReportEntity;
    reportTemplates: ReportTemplateEntity[];
  }> {
    const report = await this.reportsRepository.getReportByUUID(uuid);
    if (!report) throw new NotFoundException('Отчет не найден');

    const reportTemplates =
      await this.reportsRepository.getReportTemplates(uuid);

    return { report, reportTemplates };
  }

  async getReportFileByReportTemplateUUID(uuid: string): Promise<{
    file: Uint8Array<ArrayBufferLike>;
    mimetype: string;
    name: string;
  }> {
    const reportTemplate = await this.reportsRepository.getReportTemplate(uuid);
    if (!reportTemplate) {
      throw new NotFoundException('ReportTemplate не найден');
    }

    if (!reportTemplate.generated) {
      throw new BadRequestException('Файл отчета не был сгенерирован');
    }

    const template = await this.templatesRepository.getTemplateByUUID(
      reportTemplate.templateId,
    );
    if (!template) {
      throw new NotFoundException('Шаблон не найден');
    }

    const templateType = await this.templatesRepository.getTemplateTypeByID(
      template.typeId,
    );
    if (!templateType) {
      throw new NotFoundException('Тип шаблона не найден');
    }

    const s3Key = `${reportTemplate.uuid}_report.${templateType.nameOutput.toLowerCase()}`;
    const file = await this.s3Service.getObject({
      key: s3Key,
      bucket: this.configService.get<string>('s3ReportBucket'),
    });

    if (!file) {
      throw new NotFoundException('Файл отчета не найден');
    }

    return {
      file,
      mimetype: S3Mimetypes[templateType.nameOutput.toLowerCase()] as string,
      name: s3Key,
    };
  }

  async getReports({
    userlogin,
    sort,
    limit,
    offset,
  }: GetReportsQueryDTO): Promise<{
    data: ReportWithLaunchesEntity[];
    total: number;
  }> {
    const reports = await this.reportsRepository.getReportsWithLaunchesList({
      userlogin,
      sort,
      limit,
      offset,
    });

    return reports;
  }
}
