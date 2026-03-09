import { Module } from '@nestjs/common';
import ReportGeneratorFactory from './report-generator.factory';
import ReportGeneratorXLSX from './generators/report-generator.xlsx';
import ReportGeneratorPDF from './generators/report-generator.pdf';
import BrowserModule from 'src/core/browser/browser.module';

@Module({
  imports: [BrowserModule],
  providers: [ReportGeneratorFactory, ReportGeneratorXLSX, ReportGeneratorPDF],
  exports: [ReportGeneratorFactory],
})
export class ReportGeneratorModule {}
