import { Tags } from 'src/core/types/types';
import {
  ReportEntity,
  ReportTemplateEntity,
  ReportWithLaunchesEntity,
} from '../entities/entities';
import GetReportsQueryDTO from '../dto/get-reports-query.dto';

export default abstract class ReportsRepositoryAbstract {
  abstract create({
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
  }>;

  abstract delete({
    uuid,
    isSoft,
  }: {
    uuid: string;
    isSoft?: boolean;
  }): Promise<void>;

  abstract getReportByUUID(uuid: string): Promise<ReportEntity | null>;

  abstract getReportTemplates(
    reportUUID: string,
  ): Promise<ReportTemplateEntity[]>;

  abstract getReportTemplate(
    uuid: string,
  ): Promise<ReportTemplateEntity | null>;

  abstract changeReportTemplateGeneratedStatus(
    reportTemplateUUID: string,
    generated: boolean,
  ): Promise<void>;

  abstract changeReportState(
    reportUUID: string,
    stateId: number,
  ): Promise<ReportEntity>;

  abstract getReportsWithLaunchesList({
    limit,
    sort,
    userlogin,
    offset,
  }: GetReportsQueryDTO): Promise<{
    data: ReportWithLaunchesEntity[];
    total: number;
  }>;
}
