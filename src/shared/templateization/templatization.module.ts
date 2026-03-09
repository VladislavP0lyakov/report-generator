import { Module } from '@nestjs/common';
import TemplatizationServiceAbstract from './services/templatization.service.abstract';
import TemplatizationService from './services/templatization.service';

@Module({
  imports: [],
  providers: [
    {
      provide: TemplatizationServiceAbstract,
      useClass: TemplatizationService,
    },
  ],
  exports: [TemplatizationServiceAbstract],
})
export class TemplatizationModule {}
