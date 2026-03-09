import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { v4 } from 'uuid';
import TemplatesServiceAbstract, {
  CreateTemplateServiceArgs,
} from './templates.service.abstract';
import S3ServiceAbstract from 'src/core/s3/services/s3.service.abstract';
import { FileMimetypes } from 'src/core/constants/constants';
import { ConfigService } from '@nestjs/config';
import { ConfigData } from 'src/core/config/load-env';
import TemplatesRepositoryAbstract from '../repositories/templates.repository.abstract';
import { TemplateEntity } from '../entities/entities';

@Injectable()
export default class TemplatesService implements TemplatesServiceAbstract {
  constructor(
    private readonly s3Service: S3ServiceAbstract,
    private readonly configService: ConfigService<ConfigData, true>,
    private readonly templatesRepository: TemplatesRepositoryAbstract,
  ) {}

  async create({
    createTemplateReqQueryDTO,
    file,
    userlogin,
  }: CreateTemplateServiceArgs): Promise<TemplateEntity> {
    const templateFromDB = await this.templatesRepository.getTemplateByName(
      createTemplateReqQueryDTO.name,
    );

    if (templateFromDB) {
      throw new BadRequestException('Шаблон с таким именем уже существует');
    }

    const uuid = v4();

    const fileType =
      Object.entries(FileMimetypes).find(
        (item) => item[1] === file.mimetype,
      )?.[0] || '';

    const s3Key = `${uuid}_template.${fileType}`;
    const bucket = this.configService.get<string>('s3TemplatesBucket');

    await this.s3Service.putObject({
      bucket,
      key: s3Key,
      buffer: file.buffer,
      mimetype: file.mimetype,
    });

    const templateType =
      await this.templatesRepository.getTemplateTypeByNameInput(
        fileType.toUpperCase(),
      );

    if (!templateType)
      throw new InternalServerErrorException('Ошибка при создании шаблона');

    const template = await this.templatesRepository
      .createTemplate({
        uuid,
        description: createTemplateReqQueryDTO.description || '',
        name: createTemplateReqQueryDTO.name,
        userlogin,
        typeId: templateType.id,
      })
      .catch(async () => {
        await this.s3Service.deleteObject({ key: s3Key, bucket });
        throw new InternalServerErrorException(
          'Ошибка при создании шаблона в БД',
        );
      });

    return template;
  }

  async getTemplateByUUID(uuid: string): Promise<TemplateEntity> {
    const template = await this.templatesRepository.getTemplateByUUID(uuid);
    if (!template) throw new NotFoundException('Шаблон не найден');
    return template;
  }

  async getTemplates({
    limit,
    offset,
  }: {
    limit: number;
    offset: number;
  }): Promise<{
    data: TemplateEntity[];
    total: number;
  }> {
    const data = await this.templatesRepository.getTemplates({ limit, offset });
    const total = await this.templatesRepository.getTemplatesCount();

    return {
      data,
      total,
    };
  }
}
