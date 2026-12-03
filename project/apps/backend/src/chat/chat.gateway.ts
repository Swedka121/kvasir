import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';
import { isUUID } from 'class-validator';
import type { Namespace, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import type { ChatHistoryMessage, ChatSendPayload } from './chat.types';
import { AuthService } from '../lib/auth.service';
import { trustedOrigins } from '../lib/trusted-origins';

const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_LENGTH = 20;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isChatSendPayload(value: unknown): value is ChatSendPayload {
  return (
    isRecord(value) &&
    Object.keys(value).length === 2 &&
    value.sender === 'user' &&
    typeof value.body === 'string' &&
    Boolean(value.body.trim()) &&
    value.body.length <= MAX_MESSAGE_LENGTH
  );
}

@WebSocketGateway({
  namespace: '/chat',
  path: '/chat',
  cors: {
    origin: trustedOrigins,
    credentials: true,
  },
  allowRequest: (request, callback) => {
    const origin = request.headers.origin;
    callback(null, origin === undefined || trustedOrigins.includes(origin));
  },
})
export class ChatGateway implements OnGatewayInit, OnGatewayConnection {
  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    private readonly authService: AuthService,
    private readonly chatService: ChatService,
  ) {}

  afterInit(server: Namespace): void {
    server.use((client, next) => {
      void this.authenticate(client).then(
        () => next(),
        (error: unknown) => {
          const errorType =
            error instanceof Error ? error.name : 'UnknownError';
          this.logger.warn(
            `Rejected chat WebSocket connection after session validation failed (errorType=${errorType}).`,
          );
          next(new Error('Unauthorized'));
        },
      );
    });
  }

  async handleConnection(client: Socket): Promise<void> {
    const userId = client.data.userId;
    const requestedRuneId = client.handshake.auth?.runeId;
    if (
      typeof userId !== 'string' ||
      typeof requestedRuneId !== 'string' ||
      !isUUID(requestedRuneId)
    ) {
      client.emit('chat:error', {
        message: 'Select a valid rune before starting a chat.',
      });
      client.disconnect(true);
      return;
    }

    client.data.runeId = requestedRuneId;
    client.data.chatReady = false;
    client.data.chatHistory = [] as ChatHistoryMessage[];
    try {
      const rune = await this.chatService.getRuneForUser(
        userId,
        requestedRuneId,
      );
      client.data.runeId = rune.id;
      client.data.chatReady = true;
      client.emit('chat:ready', { runeId: rune.id, runeTitle: rune.title });
    } catch (error) {
      this.logger.warn(
        `Rejected chat connection for inaccessible rune (userId=${userId}, runeId=${requestedRuneId}, errorType=${error instanceof Error ? error.name : 'UnknownError'}, errorMsg=${error instanceof Error ? error.message : 'UnknownError'}).`,
      );
      client.emit('chat:error', {
        message: 'The selected rune is unavailable.',
      });
      client.disconnect(true);
    }
  }

  @SubscribeMessage('chat:send')
  async handleSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: unknown,
  ): Promise<void> {
    if (!isChatSendPayload(payload)) {
      client.emit('chat:error', {
        message: `Send a message with sender "user" and a body of 1-${MAX_MESSAGE_LENGTH} characters.`,
      });
      return;
    }

    if (client.data.chatProcessing) {
      client.emit('chat:error', {
        message:
          'Wait for the current response before sending another message.',
      });
      return;
    }

    const userId = client.data.userId;
    const runeId = client.data.runeId;
    if (
      typeof userId !== 'string' ||
      typeof runeId !== 'string' ||
      client.data.chatReady !== true
    ) {
      client.emit('chat:error', {
        message: 'Reconnect to the chat before sending a message.',
      });
      return;
    }

    const body = payload.body.trim();
    const history = client.data.chatHistory as ChatHistoryMessage[];
    client.data.chatProcessing = true;
    try {
      const result = await this.chatService.respond({
        userId,
        runeId,
        body,
        history,
      });
      const userMessage: ChatHistoryMessage = { sender: 'user', body };
      const aiHistoryMessage: ChatHistoryMessage = {
        sender: 'ai',
        body: result.message.body,
      };
      client.data.chatHistory = [
        ...history,
        userMessage,
        aiHistoryMessage,
      ].slice(-MAX_HISTORY_LENGTH);
      client.emit('chat:send', result.message);
      if (result.complete) {
        client.emit('chat:complete', {
          runeId,
          understandingConfidence: result.message.understandingConfidence,
        });
      }
    } catch (error) {
      this.logger.error(
        `Could not respond to chat message (userId=${userId}, runeId=${runeId}, errorType=${error instanceof Error ? error.name : 'UnknownError'}).`,
      );
      client.emit('chat:error', {
        message: 'Could not generate a response. Please try again.',
      });
    } finally {
      client.data.chatProcessing = false;
    }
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
