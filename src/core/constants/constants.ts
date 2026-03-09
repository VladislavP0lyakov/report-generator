export enum TemplateType {
  XLSX = 'XLSX',
  PDF = 'PDF',
}

export const FileMimetypes = {
  html: 'text/html',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

export const S3Mimetypes = { ...FileMimetypes, pdf: 'application/pdf' };

export enum ReportState {
  IN_PROGRESS = 1,
  CREATED = 2,
  FAILED = 3,
}
