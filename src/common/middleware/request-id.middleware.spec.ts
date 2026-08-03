import { Request, Response } from 'express';
import {
  REQUEST_ID_HEADER,
  RequestIdMiddleware,
} from './request-id.middleware';

describe('RequestIdMiddleware (unit)', () => {
  const middleware = new RequestIdMiddleware();

  it('should reuse incoming request id', () => {
    const req = {
      header: jest.fn().mockReturnValue('incoming-id'),
      headers: {} as Record<string, string>,
    };
    const res = { setHeader: jest.fn() };
    const next = jest.fn();

    middleware.use(req as unknown as Request, res as unknown as Response, next);

    expect(req.headers[REQUEST_ID_HEADER]).toBe('incoming-id');
    expect(res.setHeader).toHaveBeenCalledWith(
      REQUEST_ID_HEADER,
      'incoming-id',
    );
    expect(next).toHaveBeenCalled();
  });

  it('should generate a request id when missing', () => {
    const req = {
      header: jest.fn().mockReturnValue(undefined),
      headers: {} as Record<string, string>,
    };
    const res = { setHeader: jest.fn() };
    const next = jest.fn();

    middleware.use(req as unknown as Request, res as unknown as Response, next);

    expect(req.headers[REQUEST_ID_HEADER]).toEqual(expect.any(String));
    expect(res.setHeader).toHaveBeenCalledWith(
      REQUEST_ID_HEADER,
      req.headers[REQUEST_ID_HEADER],
    );
    expect(next).toHaveBeenCalled();
  });
});
