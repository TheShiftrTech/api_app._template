import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import * as pc from 'picocolors';

type ColorFn = (value: string) => string;

@Injectable()
export class HttpLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const start = process.hrtime.bigint();
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('user-agent') ?? '-';

    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
      const statusCode = res.statusCode;
      const contentLength = res.getHeader('content-length');
      const size =
        contentLength !== undefined ? `${String(contentLength)}b` : '-';

      const line = [
        pc.dim(this.formatTimestamp()),
        this.colorMethod(method)(method.padEnd(7)),
        originalUrl,
        this.colorStatus(statusCode)(String(statusCode)),
        pc.yellow(`${durationMs.toFixed(1)}ms`),
        pc.cyan(size),
        pc.dim(String(ip)),
        pc.dim(this.truncate(userAgent, 80)),
      ].join(' ');

      if (statusCode >= 500) {
        this.logger.error(line);
        return;
      }

      if (statusCode >= 400) {
        this.logger.warn(line);
        return;
      }

      this.logger.log(line);
    });

    next();
  }

  private formatTimestamp(): string {
    return new Date().toISOString();
  }

  private truncate(value: string, maxLength: number): string {
    if (value.length <= maxLength) {
      return value;
    }
    return `${value.slice(0, maxLength - 3)}...`;
  }

  private colorMethod(method: string): ColorFn {
    const colors: Record<string, ColorFn> = {
      GET: pc.green,
      POST: pc.blue,
      PUT: pc.yellow,
      PATCH: pc.yellow,
      DELETE: pc.red,
      OPTIONS: pc.magenta,
      HEAD: pc.cyan,
    };

    return colors[method] ?? pc.white;
  }

  private colorStatus(statusCode: number): ColorFn {
    if (statusCode >= 500) {
      return pc.red;
    }
    if (statusCode >= 400) {
      return statusCode === 401 || statusCode === 403 ? pc.magenta : pc.yellow;
    }
    if (statusCode >= 300) {
      return pc.cyan;
    }
    if (statusCode >= 200) {
      return pc.green;
    }
    return pc.white;
  }
}
