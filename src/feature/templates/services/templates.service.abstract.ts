import CreateTemplateReqQueryDTO from '../dto/create-template-req-query.dto';
import { TemplateEntity } from '../entities/entities';

export type CreateTemplateServiceArgs = {
  createTemplateReqQueryDTO: CreateTemplateReqQueryDTO;
  file: Express.Multer.File;
  userlogin: string;
};

export default abstract class TemplatesServiceAbstract {
  abstract create({
    createTemplateReqQueryDTO,
    file,
    userlogin,
  }: CreateTemplateServiceArgs): Promise<TemplateEntity>;

  abstract getTemplateByUUID(uuid: string): Promise<TemplateEntity>;

  abstract getTemplates({
    limit,
    offset,
  }: {
    limit: number;
    offset: number;
  }): Promise<{
    data: TemplateEntity[];
    total: number;
  }>;
}
