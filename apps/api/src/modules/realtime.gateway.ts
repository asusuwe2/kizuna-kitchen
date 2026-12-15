import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/kds' })
export class KdsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(KdsGateway.name);

  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    this.logger.debug(`client connected ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`client disconnected ${client.id}`);
  }

  @SubscribeMessage('join-outlet')
  joinOutlet(@MessageBody() outletCode: string, @ConnectedSocket() client: Socket) {
    if (typeof outletCode === 'string' && outletCode.trim()) {
      client.join(`outlet:${outletCode.trim()}`);
    }
    return { ok: true };
  }

  emitOrderUpdate(outletCode: string, payload: unknown) {
    this.server?.to(`outlet:${outletCode}`).emit('order:update', payload);
  }
}