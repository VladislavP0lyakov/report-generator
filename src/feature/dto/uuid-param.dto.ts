import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export default class UUIDParamDto {
  @ApiProperty({ description: 'UUID', format: 'uuid' })
  @IsUUID('all', { message: 'Неверный формат UUID' })
  uuid: string;
}
