import { Logger } from '@nestjs/common';
import {
  OnGatewayInit,
  OnGatewayConnection,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { AuthService } from '../lib/auth.service';
import { trustedOrigins } from '../lib/trusted-origins';
import { JobProcessingUpdate } from '../lib/jobProcessing.types';

@WebSocketGateway({
  cors: {
    origin: trustedOrigins,
    credentials: true,
  },
  allowRequest: (request, callback) => {
    const origin = request.headers.origin;
    callback(null, origin === undefined || trustedOrigins.includes(origin));
  },
})
export class JobsProcessingGateway
  implements OnGatewayInit, OnGatewayConnection
{
  @WebSocketServer()
  private server!: Server;

  private readonly logger = new Logger(JobsProcessingGateway.name);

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
    client.emit('job:ready');
  }

  emitToUser(userId: string, update: JobProcessingUpdate): void {
    this.server.to(this.getUserRoom(userId)).emit('job:progress', update);
  }

  private getUserRoom(userId: string): string {
    return `job:${userId}`;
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
