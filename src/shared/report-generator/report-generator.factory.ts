import { Injectable } from '@nestjs/common';
import ReportGeneratorXLSX from './generators/report-generator.xlsx';
import ReportGeneratorPDF from './generators/report-generator.pdf';

type TemplateType = 1 | 2;

@Injectable()
export default class ReportGeneratorFactory {
  constructor(
    private readonly reportGeneratorXLSX: ReportGeneratorXLSX,
    private readonly reportGeneratorPDF: ReportGeneratorPDF,
  ) {}

  public get(templateType: TemplateType & 1): ReportGeneratorXLSX;
  public get(templateType: TemplateType & 2): ReportGeneratorPDF;
  public get(
    templateType: TemplateType,
  ): ReportGeneratorXLSX | ReportGeneratorPDF {
    switch (templateType) {
      case 1:
        return this.reportGeneratorXLSX;
      case 2:
        return this.reportGeneratorPDF;
      default:
        throw new Error('Неверный тип шаблона');
    }
  }
}
