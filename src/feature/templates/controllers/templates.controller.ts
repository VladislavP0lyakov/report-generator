import {
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  Headers,
  Get,
  Param,
  Body,
} from '@nestjs/common';
import { ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import TemplatesServiceAbstract from '../services/templates.service.abstract';
import { FileMimetypes } from 'src/core/constants/constants';
import { FileInterceptor } from '@nestjs/platform-express';
import CreateTemplateReqQueryDTO from '../dto/create-template-req-query.dto';
import CreateTemplateResDTO from '../dto/create-template-res.dto';
import UUIDParamDto from '../../dto/uuid-param.dto';
import GetTemplatesReqDTO from '../dto/get-templates-req.dto';
import UploadFileBodyDTO from '../dto/upload-file-body.dto';
import GetTemplatesResDTO from '../dto/get-templates-res.dto';

@Controller({
  path: 'v1/templates',
  version: '1',
})
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesServiceAbstract) {}
  @ApiOperation({
    summary: 'Создание шаблона',
    description: 'Создание сущности шаблона',
  })
  @ApiResponse({
    status: 201,
    description: 'Шаблон успешно создан',
    type: CreateTemplateResDTO,
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  @Post()
  async create(
    @Query() createTemplateReqQueryDTO: CreateTemplateReqQueryDTO,
    @Body() _: UploadFileBodyDTO,
    @Headers() { userlogin = 'reports-service-user' }: { userlogin: string },
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 100 * 1024 * 1024 }),
          new FileTypeValidator({
            skipMagicNumbersValidation: true,
            fileType: new RegExp(
              [FileMimetypes.html, FileMimetypes.xlsx].join('|'),
            ),
          }),
        ],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
  ): Promise<CreateTemplateResDTO> {
    return this.templatesService.create({
      createTemplateReqQueryDTO,
      file,
      userlogin,
    });
  }

  @ApiOperation({
    summary: 'Получение шаблона по UUID',
    description: 'Получение шаблона по UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Шаблон успешно получен',
    type: CreateTemplateResDTO,
  })
  @Get('/:uuid')
  async getTemplateByUUID(
    @Param() { uuid }: UUIDParamDto,
  ): Promise<CreateTemplateResDTO> {
    return this.templatesService.getTemplateByUUID(uuid);
  }

  @ApiOperation({
    summary: 'Получение списка шаблонов',
    description: 'Получение списка шаблонов',
  })
  @ApiResponse({
    status: 200,
    description: 'Шаблоны успешно получены',
    type: GetTemplatesResDTO,
  })
  @Get()
  async getTemplates(
    @Query() { limit, offset }: GetTemplatesReqDTO,
  ): Promise<GetTemplatesResDTO> {
    return this.templatesService.getTemplates({ limit, offset });
  }
}
