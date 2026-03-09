import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsObject, IsUUID } from 'class-validator';
import { Tags } from 'src/core/types/types';

export default class CreateReportBodyDTO {
  @ApiProperty({
    description: 'Данные для заполнения отчета',
    required: true,
  })
  @IsObject({ message: 'Данные для заполнения отчета должны быть объектом' })
  data: Tags;

  @ApiProperty({
    description: 'Массив UUID шаблонов',
    type: [String],
    format: 'uuid',
    example: ['f81d4fae-7dec-11d0-a765-00a0c91e6bf6'],
  })
  @IsArray({ message: 'template_uuids должен быть массивом' })
  @ArrayNotEmpty({ message: 'Массив template_uuids не должен быть пустым' })
  @IsUUID('4', { each: true, message: 'Каждый элемент должен быть UUID' })
  template_uuids: string[];
}
