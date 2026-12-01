import { Logger } from '@nestjs/common';
import {
  OnGatewayInit,
  OnGatewayConnection,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { AuthService } from '../lib/auth.service';
import type {
  RuneTestProcessingUpdate,
  TomProcessingUpdate,
} from '../lib/tomProcessing.types';

const TRUSTED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3001',
  'tauri://localhost',
  'http://tauri.localhost',
];

@WebSocketGateway({
  cors: {
    origin: TRUSTED_ORIGINS,
    credentials: true,
  },
  allowRequest: (request, callback) => {
    const origin = request.headers.origin;
    callback(null, origin === undefined || TRUSTED_ORIGINS.includes(origin));
  },
})
export class TomProcessingGateway
  implements OnGatewayInit, OnGatewayConnection
{
  @WebSocketServer()
  private server!: Server;

  private readonly logger = new Logger(TomProcessingGateway.name);

  constructor(private readonly authService: AuthService) {}

  afterInit(server: Server): void {
    server.use((client, next) => {
      void this.authenticate(client).then(
        () => next(),
        (error: unknown) => {
          const errorType =
            error instanceof Error ? error.name : 'UnknownError';
          this.logger.warn(
            `Rejected WebSocket connection after session validation failed (errorType=${errorType}).`,
          );
          next(new Error('Unauthorized'));
        },
      );
    });
  }

  async handleConnection(client: Socket): Promise<void> {
    const userId = client.data.userId;
    if (typeof userId !== 'string') {
      client.disconnect(true);
      return;
    }

    await client.join(this.getUserRoom(userId));
    client.emit('tom:ready');
  }

  emitToUser(userId: string, update: TomProcessingUpdate): void {
    this.server.to(this.getUserRoom(userId)).emit('tom:progress', update);
  }

  emitRuneTestProgressToUser(
    userId: string,
    update: RuneTestProcessingUpdate,
  ): void {
    this.server
      .to(this.getUserRoom(userId))
      .emit('rune-test:progress', update);
  }

  private getUserRoom(userId: string): string {
    return `tom-processing:${userId}`;
  }

  private async authenticate(client: Socket): Promise<void> {
    const cookie = client.handshake.headers.cookie;
    if (!cookie) {
      throw new Error('Missing session cookie.');
    }

    const session = await this.authService.auth.api.getSession({
      headers: new Headers({ cookie }),
    });
    if (!session) {
      throw new Error('Session is invalid.');
    }

    client.data.userId = session.user.id;
  }
}
