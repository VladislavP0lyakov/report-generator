import { ApiProperty } from '@nestjs/swagger';
import CreateReportResDTO from './create-report-res.dto';

class ReportTemplateDTO {
  @ApiProperty()
  uuid: string;

  @ApiProperty()
  reportId: string;

  @ApiProperty()
  templateId: string;

  @ApiProperty()
  generated: boolean;
}

export default class GetFullReportResDTO {
  @ApiProperty()
  report: CreateReportResDTO;

  @ApiProperty({ type: [ReportTemplateDTO] })
  reportTemplates: ReportTemplateDTO[];
}
