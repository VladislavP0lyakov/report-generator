import { Injectable } from '@nestjs/common';
import ReportGeneratorAbstract, {
  GenerateArgs,
} from './report-generator.abstract';
import BrowserService from 'src/core/browser/services/browser.service';
import { Tags } from 'src/core/types/types';

@Injectable()
export default class ReportGeneratorPDF implements ReportGeneratorAbstract {
  constructor(private readonly browserService: BrowserService) {}

  private flattenData(data: object, prefix = ''): Tags {
    const result: Tags = {};

    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        const newKey = prefix ? `${prefix}.${key}` : key;
        const value = data[key as keyof typeof data];

        if (
          typeof value === 'object' &&
          value !== null &&
          !Array.isArray(value)
        ) {
          Object.assign(result, this.flattenData(value as object, newKey));
        } else {
          result[newKey] = value;
        }
      }
    }

    return result;
  }

  async generate({
    file,
    data,
  }: GenerateArgs): Promise<Uint8Array<ArrayBufferLike>> {
    const page = await this.browserService.getPage();
    if (!page) {
      throw new Error('Ошибка при создании страницы');
    }

    try {
      let htmlTemplate = Buffer.from(file).toString('utf-8');
      const flattenedData = this.flattenData(data);

      for (const key in flattenedData) {
        if (Object.hasOwnProperty.call(flattenedData, key)) {
          const value = flattenedData[key];
          const placeholder = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
          htmlTemplate = htmlTemplate.replace(placeholder, value as string);
        }
      }

      await page.setContent(htmlTemplate, { waitUntil: 'networkidle0' });
      const pdfBuffer = await page.pdf({ format: 'A4' });

      return pdfBuffer;
    } finally {
      await page.close();
    }
  }
}
