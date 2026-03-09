import { TemplateEntity, TemplateTypeEntity } from '../entities/entities';

export type CreateTemplateArgs = {
  name: string;
  typeId: number;
  description: string;
  userlogin: string;
  uuid?: string;
};

export default abstract class TemplatesRepositoryAbstract {
  abstract createTemplate({
    name,
    typeId,
    description,
    userlogin,
    uuid,
  }: CreateTemplateArgs): Promise<TemplateEntity>;

  abstract getTemplateTypeByNameInput(
    nameInput: string,
  ): Promise<TemplateTypeEntity | null>;

  abstract getTemplateTypeByID(id: number): Promise<TemplateTypeEntity | null>;

  abstract getTemplateByName(name: string): Promise<TemplateEntity | null>;

  abstract getTemplateByUUID(uuid: string): Promise<TemplateEntity | null>;

  abstract getTemplateByUUIDs(uuids: string[]): Promise<TemplateEntity[]>;

  abstract getTemplates({
    limit,
    offset,
  }: {
    limit: number;
    offset: number;
  }): Promise<TemplateEntity[]>;

  abstract getTemplatesCount(): Promise<number>;
}
