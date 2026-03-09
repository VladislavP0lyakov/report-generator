import { Tags } from 'src/core/types/types';
import {
  ReportEntity,
  ReportWithLaunchesEntity,
  ReportTemplateEntity,
} from '../entities/entities';
import GetReportsQueryDTO from '../dto/get-reports-query.dto';

type CreateReportArgs = {
  data: Tags;
  templateUUIDs: string[];
  userlogin: string;
};

export default abstract class ReportsServiceAbstract {
  abstract create({
    data,
    userlogin,
    templateUUIDs,
  }: CreateReportArgs): Promise<ReportEntity>;

  abstract generateReport({
    reportUUID,
    templateUUID,
  }: {
    reportUUID: string;
    templateUUID: string;
  }): Promise<void>;

  abstract getFullReportByUUID(uuid: string): Promise<{
    report: ReportEntity;
    reportTemplates: ReportTemplateEntity[];
  }>;

  abstract getReportFileByReportTemplateUUID(uuid: string): Promise<{
    file: Uint8Array<ArrayBufferLike>;
    mimetype: string;
    name: string;
  }>;

  abstract getReports({
    userlogin,
    sort,
    limit,
    offset,
  }: GetReportsQueryDTO): Promise<{
    data: ReportWithLaunchesEntity[];
    total: number;
  }>;
}
