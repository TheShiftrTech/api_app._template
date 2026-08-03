import { Logger } from '@nestjs/common';
import { BaseEntity } from './base.entity';
import { BaseService } from './base.service';

export abstract class BaseController {
  protected readonly logger = new Logger(this.constructor.name);
}

export abstract class BaseCrudController<
  T extends BaseEntity,
> extends BaseController {
  constructor(protected readonly service: BaseService<T>) {
    super();
  }

  protected getService(): BaseService<T> {
    return this.service;
  }
}
