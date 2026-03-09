import { ApiProperty } from '@nestjs/swagger';

export default class UploadFileBodyDTO {
  @ApiProperty({ type: 'string', format: 'binary', required: true })
  file: Express.Multer.File;
}
