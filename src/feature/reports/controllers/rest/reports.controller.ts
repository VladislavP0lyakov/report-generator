import {
  Controller,
  Post,
  Headers,
  Body,
  Get,
  Param,
  Res,
  HttpStatus,
  Query,
} from '@nestjs/common';
import CreateReportBodyDTO from '../../dto/create-report-body.dto';
import ReportsServiceAbstract from '../../services/reports.service.abstract';
import { ReportEntity } from '../../entities/entities';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import CreateReportResDTO from '../../dto/create-report-res.dto';
import UUIDParamDto from 'src/feature/dto/uuid-param.dto';
import GetFullReportResDTO from '../../dto/get-full-report-res.dto';
import { Response } from 'express';
import GetReportsQueryDTO from '../../dto/get-reports-query.dto';
import GetReportsResDTO from '../../dto/get-reports-res.dto';

@Controller({
  path: 'v1/reports',
  version: '1',
})
export class ReportsController {
  constructor(private readonly reportsService: ReportsServiceAbstract) {}

  @ApiOperation({
    summary: 'Запуск генерации отчета по набору шаблонов',
  })
  @ApiResponse({
    status: 201,
    type: CreateReportResDTO,
  })
  @Post()
  async create(
    @Headers() { userlogin = 'reports-service-user' }: { userlogin: string },
    @Body() { data, template_uuids }: CreateReportBodyDTO,
  ): Promise<ReportEntity> {
    return this.reportsService.create({
      userlogin,
      data,
      templateUUIDs: template_uuids,
    });
  }

  @ApiOperation({
    summary: 'Получение полного отчета по UUID',
  })
  @ApiResponse({
    status: 200,
    type: GetFullReportResDTO,
  })
  @Get('/:uuid')
  async getFullReportByUUID(@Param() { uuid }: UUIDParamDto) {
    return this.reportsService.getFullReportByUUID(uuid);
  }

  @ApiOperation({
    summary: 'Получение сгенерированного файла отчета по UUID ReportTemplate',
  })
  @ApiResponse({
    status: 200,
    schema: {
      type: 'string',
      example: 'binary',
      format: 'binary',
    },
  })
  @Get('/file/:uuid')
  async getReportFile(
    @Param() { uuid }: UUIDParamDto,
    @Res() res: Response,
  ): Promise<Response<Uint8Array<ArrayBufferLike>>> {
    const { file, mimetype, name } =
      await this.reportsService.getReportFileByReportTemplateUUID(uuid);

    res.set('Content-Type', mimetype);
    res.set('Content-Disposition', `attachment; filename="${name}"`);
    return res.status(HttpStatus.OK).send(file);
  }

  @ApiOperation({
    summary: 'Получение списка отчетов',
  })
  @ApiResponse({
    status: 200,
    type: GetReportsResDTO,
  })
  @Get()
  async getReports(
    @Query() { userlogin, sort, limit, offset }: GetReportsQueryDTO,
  ) {
    return this.reportsService.getReports({ userlogin, sort, limit, offset });
  }
}
