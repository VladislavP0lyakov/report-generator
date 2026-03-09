export type TemplateEntity = {
  uuid: string;
  name: string;
  typeId: number;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  isDeleted: boolean;
};

export type TemplateTypeEntity = {
  id: number;
  nameInput: string;
  nameOutput: string;
  description: string;
};
