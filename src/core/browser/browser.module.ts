import { Module } from '@nestjs/common';
import BrowserService from './services/browser.service';

@Module({
  providers: [BrowserService],
  exports: [BrowserService],
})
export default class BrowserModule {}
