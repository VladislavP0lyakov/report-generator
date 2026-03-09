import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export default class GetReportsQueryDTO {
  @ApiProperty({
    required: false,
    default: false,
  })
  userlogin?: string;

  @ApiProperty({
    enum: ['asc', 'desc'],
    required: false,
    default: 'desc',
  })
  sort?: 'asc' | 'desc' = 'desc';

  @ApiProperty({
    required: false,
    default: '10',
  })
  @Transform(({ value }: { value: string }) => parseInt(value))
  limit: number = 10;

  @ApiProperty({
    required: false,
    default: '0',
  })
  @Transform(({ value }: { value: string }) => parseInt(value))
  offset: number = 0;
}
