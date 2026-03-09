import { Tags } from 'src/core/types/types';

export type ReportEntity = {
  uuid: string;
  stateId: number;
  data: Tags;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  isDeleted: boolean;
};

export type ReportTemplateEntity = {
  uuid: string;
  reportId: string;
  templateId: string;
  generated: boolean;
};

export type ReportWithLaunchesEntity = {
  report: ReportEntity;
  reportTemplates: ReportTemplateEntity[];
};
