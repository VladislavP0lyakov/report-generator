import { Injectable } from '@nestjs/common';
import ReportsRepositoryAbstract from './reports.repository.abstract';
import { Tags } from 'src/core/types/types';
import PrismaService from 'src/core/prisma/services/prisma.service';
import {
  ReportEntity,
  ReportTemplateEntity,
  ReportWithLaunchesEntity,
} from '../entities/entities';
import GetReportsQueryDTO from '../dto/get-reports-query.dto';

@Injectable()
export default class ReportsRepository implements ReportsRepositoryAbstract {
  constructor(private readonly prismaService: PrismaService) {}

  async create({
    uuid,
    data,
    templateUUIDs,
    userlogin,
  }: {
    uuid?: string;
    data: Tags;
    templateUUIDs: string[];
    userlogin: string;
  }): Promise<{
    report: ReportEntity;
    reportTemplates: ReportTemplateEntity[];
  }> {
    return this.prismaService.$transaction(async (tx) => {
      const report = (await tx.report.create({
        data: {
          uuid,
          data,
          stateId: 1,
          createdBy: userlogin,
          updatedBy: userlogin,
        },
      })) as ReportEntity;

      const reportTemplates = await tx.reportTemplate.createManyAndReturn({
        data: templateUUIDs.map((templateUUID) => ({
          reportId: report.uuid,
          templateId: templateUUID,
        })),
      });

      return { report, reportTemplates };
    });
  }

  async delete({
    uuid,
    isSoft = true,
  }: {
    uuid: string;
    isSoft?: boolean;
  }): Promise<void> {
    if (isSoft) {
      await this.prismaService.report.update({
        where: {
          uuid,
        },
        data: {
          isDeleted: true,
        },
      });
    } else {
      await this.prismaService.report.delete({
        where: {
          uuid,
        },
      });
    }
  }

  async getReportByUUID(uuid: string): Promise<ReportEntity | null> {
    const report = await this.prismaService.report.findUnique({
      where: {
        uuid,
      },
    });

    return report as ReportEntity;
  }

  async getReportTemplates(
    reportUUID: string,
  ): Promise<ReportTemplateEntity[]> {
    return this.prismaService.reportTemplate.findMany({
      where: {
        reportId: reportUUID,
      },
    });
  }

  async getReportTemplate(uuid: string): Promise<ReportTemplateEntity | null> {
    return this.prismaService.reportTemplate.findUnique({
      where: {
        uuid,
      },
    });
  }

  async changeReportTemplateGeneratedStatus(
    reportTemplateUUID: string,
    generated: boolean,
  ): Promise<void> {
    await this.prismaService.reportTemplate.update({
      where: {
        uuid: reportTemplateUUID,
      },
      data: {
        generated,
      },
    });
  }

  async changeReportState(
    reportUUID: string,
    stateId: number,
  ): Promise<ReportEntity> {
    return (await this.prismaService.report.update({
      where: {
        uuid: reportUUID,
      },
      data: {
        stateId,
        updatedAt: new Date(),
      },
    })) as ReportEntity;
  }

  async getReportsWithLaunchesList({
    limit,
    sort,
    userlogin,
    offset,
  }: GetReportsQueryDTO): Promise<{
    data: ReportWithLaunchesEntity[];
    total: number;
  }> {
    const reports = await this.prismaService.report.findMany({
      include: {
        templates: true,
      },
      orderBy: {
        createdAt: sort,
      },
      where: {
        isDeleted: false,
        createdBy: userlogin,
      },
      take: limit,
      skip: offset,
    });

    const reportsWithLaunches = reports.map(({ templates, ...reportData }) => ({
      report: reportData,
      reportTemplates: templates,
    })) as ReportWithLaunchesEntity[];

    const total = await this.prismaService.report.count({
      where: {
        isDeleted: false,
      },
    });

    return { data: reportsWithLaunches, total };
  }
}
