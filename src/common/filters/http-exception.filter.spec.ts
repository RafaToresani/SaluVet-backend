import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { AppException } from '../errors/app.exception';
import { HttpExceptionFilter } from './http-exception.filter';

describe('HttpExceptionFilter', () => {
  const json = jest.fn();
  const status = jest.fn(() => ({ json }));
  const host = {
    switchToHttp: () => ({
      getResponse: () => ({ status }),
      getRequest: () => ({ method: 'GET', url: '/things' }),
    }),
  } as unknown as ArgumentsHost;

  function respond(exception: unknown) {
    new HttpExceptionFilter().catch(exception, host);
    const [[body]] = json.mock.calls as [Record<string, unknown>][];
    return body;
  }

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation();
  });

  it('should expose the code and params of an application error', () => {
    const body = respond(
      new AppException(
        {
          code: 'THING_NOT_FOUND',
          status: HttpStatus.NOT_FOUND,
          message: 'Thing not found',
        },
        { id: 1 },
      ),
    );

    expect(status).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
    expect(body).toMatchObject({
      success: false,
      data: null,
      code: 'THING_NOT_FOUND',
      message: 'Thing not found',
      params: { id: 1 },
    });
  });

  it.each([
    [HttpStatus.UNAUTHORIZED, 'UNAUTHORIZED'],
    [HttpStatus.NOT_FOUND, 'NOT_FOUND'],
  ])('should derive the code from status %i', (statusCode, code) => {
    expect(respond(new HttpException('Rejected', statusCode))).toMatchObject({
      code,
    });
  });

  it('should hide the details of an unexpected error', () => {
    const body = respond(new Error('connection refused'));

    expect(status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(body).toMatchObject({
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
    });
  });
});
