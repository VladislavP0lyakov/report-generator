import { ReportWithLaunchesEntity } from '../../entities/entities';

export default abstract class ReportsGatewayAbstract {
  abstract emitReportStatusUpdate(report: ReportWithLaunchesEntity): void;
}
