import { IncomingMessage, ServerResponse } from 'http';
import { SerializedError, SerializedRequest } from 'pino';
import {
  levelByStatus,
  serializeError,
  serializeRequest,
} from './utils/logger.utils';

class PrismaClientValidationError extends Error {}

function serialized(error: Error): SerializedError {
  return {
    type: error.constructor.name,
    message: error.message,
    stack: error.stack ?? '',
    raw: error,
  } as SerializedError;
}

describe('Logger options', () => {
  it.each([
    [200, 'info'],
    [401, 'warn'],
    [409, 'warn'],
    [500, 'error'],
  ])('should log status %i as %s', (statusCode, level) => {
    const response = { statusCode } as ServerResponse;

    expect(levelByStatus({} as IncomingMessage, response)).toBe(level);
  });

  it('should drop the query string and the headers of a request', () => {
    const result = serializeRequest({
      id: 'id',
      method: 'GET',
      url: '/api/v1/owners?searchTerm=30111222',
      headers: { authorization: 'Bearer token' },
      remoteAddress: '::1',
    } as unknown as SerializedRequest);

    expect(result).toEqual({
      id: 'id',
      method: 'GET',
      url: '/api/v1/owners',
      remoteAddress: '::1',
    });
  });

  it('should keep the message of an application error', () => {
    const result = serializeError(serialized(new Error('connection refused')));

    expect(result).toMatchObject({ message: 'connection refused' });
  });

  it.each([
    [
      'a Prisma error',
      new PrismaClientValidationError('Invalid data:\n  email: "a@b.com"'),
    ],
    [
      'an error caused by Prisma',
      new Error('Failed for a@b.com', {
        cause: new PrismaClientValidationError('a@b.com'),
      }),
    ],
  ])('should keep only the stack frames of %s', (_name, error) => {
    const result = serializeError(serialized(error));

    expect(result).not.toHaveProperty('message');
    expect(result.stack).toContain('at ');
    expect(JSON.stringify(result)).not.toContain('a@b.com');
  });
});
