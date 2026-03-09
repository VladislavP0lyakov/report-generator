import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import ReportsServiceAbstract from '../../services/reports.service.abstract';

type JobData = {
  reportUUID: string;
  templateUUID: string;
};

@Processor('report-generation')
export class ReportsProcessor extends WorkerHost {
  constructor(private readonly reportsService: ReportsServiceAbstract) {
    super();
  }

  async process(job: Job<JobData>): Promise<void> {
    switch (job.name) {
      case 'generate': {
        await this.reportsService.generateReport(job.data);
        break;
      }
    }
  }
}
