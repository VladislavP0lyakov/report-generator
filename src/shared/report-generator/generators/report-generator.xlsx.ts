import { Injectable } from '@nestjs/common';
import ReportGeneratorAbstract, {
  GenerateArgs,
} from './report-generator.abstract';

@Injectable()
export default class ReportGeneratorXLSX implements ReportGeneratorAbstract {
  // Не реализованный модуль генерации XLSX отчетов.
  // При необходимости введения новых типов отчетов можно расширить новыми модулями
  async generate({
    file,
    data,
  }: GenerateArgs): Promise<Uint8Array<ArrayBufferLike>> {
    return Buffer.alloc(0);
  }
}
