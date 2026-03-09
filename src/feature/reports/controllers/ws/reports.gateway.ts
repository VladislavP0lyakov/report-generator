import { Injectable } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import ReportsGatewayAbstract from './reports.gateway.abstract';
import { ReportWithLaunchesEntity } from '../../entities/entities';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: process.env.ADMIN_PANEL_HOST,
  },
  namespace: 'reports',
})
export class ReportsGateway implements ReportsGatewayAbstract {
  @WebSocketServer()
  server: Server;

  emitReportStatusUpdate(report: ReportWithLaunchesEntity): void {
    this.server.emit('reportStatusUpdate', report);
  }
}
