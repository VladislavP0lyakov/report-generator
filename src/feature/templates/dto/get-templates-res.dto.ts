import { ApiProperty } from '@nestjs/swagger';
import CreateTemplateResDTO from './create-template-res.dto';

export default class GetTemplatesResDTO {
  @ApiProperty({ type: [CreateTemplateResDTO] })
  data: CreateTemplateResDTO[];

  total: number;
}
