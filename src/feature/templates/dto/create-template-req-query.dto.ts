import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, NotContains } from 'class-validator';

export default class CreateTemplateReqQueryDTO {
  @ApiProperty({
    example: 'daily-report',
    required: true,
    description: 'Наименование шаблона',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsNotEmpty({ message: 'Отсутствует наименование шаблона' })
  @IsString({ message: 'Наименование шаблона должно быть строкой' })
  @NotContains(' ', {
    message: 'Наименование шаблона не должно содержать пробелов',
  })
  name: string;

  @ApiProperty({
    example: 'Тестовый шаблон',
    required: false,
    description: 'Описание шаблона',
  })
  @IsString({ message: 'Описание шаблона должно быть строкой' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  description?: string;
}
