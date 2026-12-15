import { randomUUID } from 'crypto';
import { IncomingMessage, ServerResponse } from 'http';
import { LevelWithSilent, SerializedError, SerializedRequest } from 'pino';
import {
  PRISMA_ERROR_PREFIX,
  REQUEST_ID_HEADER,
  STACK_FRAME_PATTERN,
} from '../constants/logger.constants';

export function generateRequestId(
  _request: IncomingMessage,
  response: ServerResponse,
): string {
  const requestId = randomUUID();
  response.setHeader(REQUEST_ID_HEADER, requestId);
  return requestId;
}

export function levelByStatus(
  _request: IncomingMessage,
  response: ServerResponse,
  error?: Error,
): LevelWithSilent {
  if (error || response.statusCode >= 500) return 'error';
  if (response.statusCode >= 400) return 'warn';
  return 'info';
}

export function serializeRequest(request: SerializedRequest) {
  return {
    id: request.id,
    method: request.method,
    url: request.url.split('?')[0],
    remoteAddress: request.remoteAddress,
  };
}

export function serializeResponse(response: { statusCode: number }) {
  return { statusCode: response.statusCode };
}

export function serializeError(error: SerializedError) {
  const { type, message, stack } = error;
  const { code } = error.raw as { code?: unknown };

  if (!involvesPrisma(error.raw)) return { type, code, message, stack };

  return {
    type,
    code,
    stack: stack
      ?.split('\n')
      .filter((line) => STACK_FRAME_PATTERN.test(line))
      .join('\n'),
  };
}

function involvesPrisma(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (error.constructor.name.startsWith(PRISMA_ERROR_PREFIX)) return true;
  return involvesPrisma(error.cause);
}
