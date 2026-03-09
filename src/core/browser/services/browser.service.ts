import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Browser, BrowserEvent, connect, Page } from 'puppeteer-core';
import { ConfigData } from '../../config/load-env';

@Injectable()
export default class BrowserService implements OnModuleInit, OnModuleDestroy {
  constructor(
    private readonly configService: ConfigService<ConfigData, true>,
  ) {}

  private browser: Browser;

  async onModuleInit() {
    try {
      this.browser = await connect({
        browserWSEndpoint: this.configService.get('browserUrl'),
      });
    } catch (err: unknown) {
      throw new Error(`Ошибка соединения с браузером: ${(err as Error).stack}`);
    }
  }

  async onModuleDestroy() {
    if (this.browser) {
      this.browser.removeAllListeners(BrowserEvent.Disconnected);
      try {
        if (this.browser.connected) {
          await this.browser.close();
        }
      } catch (error) {
        console.error('Ошибка при закрытии браузера:', error);
      }
    }
  }

  public async getPage(): Promise<Page> {
    if (!this.browser || !this.browser.connected) {
      await this.onModuleInit();
    }
    return this.browser.newPage();
  }
}
