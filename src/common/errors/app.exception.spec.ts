import { HttpStatus } from '@nestjs/common';
import { AppException } from './app.exception';

describe('AppException', () => {
  it('should carry the status, code and message of its definition', () => {
    const exception = new AppException({
      code: 'THING_NOT_FOUND',
      status: HttpStatus.NOT_FOUND,
      message: 'Thing not found',
    });

    expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
    expect(exception.code).toBe('THING_NOT_FOUND');
    expect(exception.getResponse()).toMatchObject({
      code: 'THING_NOT_FOUND',
      message: 'Thing not found',
    });
  });

  it('should build the message from the params and expose them', () => {
    const exception = new AppException(
      {
        code: 'DAY_NOT_FOUND',
        status: HttpStatus.NOT_FOUND,
        message: ({ day }) => `Day ${day} not found`,
      },
      { day: 'MONDAY' },
    );

    expect(exception.getResponse()).toMatchObject({
      message: 'Day MONDAY not found',
      params: { day: 'MONDAY' },
    });
  });
});
