import {
  ArgumentsHost,
  HttpException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { GlobalExceptionFilter } from './http-exception.filter';

describe('GlobalExceptionFilter (unit)', () => {
  const filter = new GlobalExceptionFilter();

  function createHost(exceptionHandled = true) {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const response = { status };
    const request = {
      url: '/api/test',
      method: 'GET',
      header: jest.fn().mockReturnValue('req-1'),
    };

    const host = {
      switchToHttp: () => ({
        getResponse: () => response,
        getRequest: () => request,
      }),
    } as unknown as ArgumentsHost;

    return { host, json, status, exceptionHandled };
  }

  it('should format HttpException responses', () => {
    const { host, json, status } = createHost();
    filter.catch(new NotFoundException('missing'), host);

    expect(status).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.NOT_FOUND,
        path: '/api/test',
        requestId: 'req-1',
      }),
    );
  });

  it('should format unknown errors as 500', () => {
    const { host, json, status } = createHost();
    filter.catch(new Error('boom'), host);

    expect(status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
      }),
    );
  });

  it('should accept string HttpException bodies', () => {
    const { host, json } = createHost();
    filter.catch(new HttpException('plain', HttpStatus.BAD_REQUEST), host);

    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'plain',
      }),
    );
  });
});
