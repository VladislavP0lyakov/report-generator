import { api } from '../axios';

export interface Template {
  uuid: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface Generation {
  uuid: string;
  stateId: number;
  createdAt: string;
}

export interface ReportsWithLaunch {
  report: {
    uuid: string;
    stateId: number;
    data: unknown;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
    updatedBy: string;
    isDeleted: boolean;
  };
  reportTemplates: {
    uuid: string;
    reportId: string;
    templateId: string;
    generated: boolean;
  }[];
}

export interface GetReportsResDTO {
  data: ReportsWithLaunch[];
  total: number;
}

export const uploadTemplate = (file: File, name: string, description: string, userlogin: string) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/v1/templates', formData, {
    params: { name, description },
    headers: { 'Content-Type': 'multipart/form-data', userlogin },
  });
};

export const getTemplates = (limit = 10, offset = 0): Promise<{ data: { data: Template[], total: number } }> => {
  return api.get('/v1/templates', { params: { limit, offset } });
};

export const createReport = (template_uuids: string[], data: object, userlogin: string): Promise<{ data: Generation }> => {
  return api.post('/v1/reports', { template_uuids, data }, { headers: { userlogin}});
};

export const getReportFile = async (uuid: string) => {
  const response = await api.get(`/v1/reports/file/${uuid}`, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  // Extract filename from content-disposition header if available, otherwise fallback
  const contentDisposition = response.headers['content-disposition'];
  let filename = `${uuid}.pdf`; // fallback filename
  if (contentDisposition) {
    const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
    if (filenameMatch && filenameMatch.length > 1) filename = filenameMatch[1].replace(/"/g, '');
  }
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const getReports = async (
  limit: number,
  offset: number,
  sort: 'asc' | 'desc',
  userlogin?: string | null
): Promise<{ data: GetReportsResDTO }> => {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
    sort,
  });
  if (userlogin) {
    params.append('userlogin', userlogin);
  }
  const response = await api.get(`/v1/reports?${params.toString()}`);
  return response;
};