import { ApiProperty } from '@nestjs/swagger';
import { Tags } from 'src/core/types/types';

export default class CreateReportResDTO {
  @ApiProperty()
  uuid: string;

  @ApiProperty()
  stateId: number;

  @ApiProperty()
  data: Tags;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  createdBy: string;

  @ApiProperty()
  updatedBy: string;

  @ApiProperty()
  isDeleted: boolean;
}
