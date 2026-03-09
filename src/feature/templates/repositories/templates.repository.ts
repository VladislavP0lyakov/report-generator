import PrismaService from 'src/core/prisma/services/prisma.service';
import TemplatesRepositoryAbstract, {
  CreateTemplateArgs,
} from './templates.repository.abstract';
import { Injectable } from '@nestjs/common';
import { TemplateEntity, TemplateTypeEntity } from '../entities/entities';

@Injectable()
export default class TemplatesRepository implements TemplatesRepositoryAbstract {
  constructor(private readonly prismaService: PrismaService) {}

  async createTemplate({
    name,
    typeId,
    description,
    userlogin,
    uuid,
  }: CreateTemplateArgs): Promise<TemplateEntity> {
    return this.prismaService.template.create({
      data: {
        uuid,
        name,
        typeId,
        description,
        createdBy: userlogin,
        updatedBy: userlogin,
      },
    });
  }

  async getTemplateTypeByNameInput(
    nameInput: string,
  ): Promise<TemplateTypeEntity | null> {
    return this.prismaService.templateType.findFirst({
      where: {
        nameInput,
      },
    });
  }

  async getTemplateTypeByID(id: number): Promise<TemplateTypeEntity | null> {
    return this.prismaService.templateType.findFirst({
      where: {
        id,
      },
    });
  }

  async getTemplateByName(name: string): Promise<TemplateEntity | null> {
    return this.prismaService.template.findFirst({
      where: {
        name,
        isDeleted: false,
      },
    });
  }

  async getTemplateByUUID(uuid: string): Promise<TemplateEntity | null> {
    return this.prismaService.template.findFirst({
      where: {
        uuid,
        isDeleted: false,
      },
    });
  }

  async getTemplateByUUIDs(uuids: string[]): Promise<TemplateEntity[]> {
    return this.prismaService.template.findMany({
      where: {
        uuid: {
          in: uuids,
        },
        isDeleted: false,
      },
    });
  }

  async getTemplates({
    limit,
    offset,
  }: {
    limit: number;
    offset: number;
  }): Promise<TemplateEntity[]> {
    return this.prismaService.template.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      where: {
        isDeleted: false,
      },
      take: limit,
      skip: offset,
    });
  }

  async getTemplatesCount(): Promise<number> {
    return this.prismaService.template.count({
      where: {
        isDeleted: false,
      },
    });
  }
}
