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

class ReportWithLauchesDTO {
  @ApiProperty({
    type: CreateReportResDTO,
  })
  report: CreateReportResDTO;

  @ApiProperty({ type: [ReportTemplateDTO] })
  reportTemplates: ReportTemplateDTO[];
}

export default class GetReportsResDTO {
  @ApiProperty({ type: [ReportWithLauchesDTO] })
  data: ReportWithLauchesDTO[];

  @ApiProperty()
  total: number;
}
