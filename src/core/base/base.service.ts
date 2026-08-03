import { Logger, NotFoundException } from '@nestjs/common';
import {
  DeepPartial,
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  Repository,
} from 'typeorm';
import { BaseEntity } from './base.entity';

export abstract class BaseService<T extends BaseEntity> {
  protected readonly logger = new Logger(this.constructor.name);

  constructor(protected readonly repository: Repository<T>) {}

  async findAll(options?: FindManyOptions<T>): Promise<T[]> {
    return this.repository.find(options);
  }

  async findAndCount(
    options?: FindManyOptions<T>,
  ): Promise<{ data: T[]; total: number }> {
    const [data, total] = await this.repository.findAndCount(options);
    return { data, total };
  }

  async findOneById(id: string, options?: FindOneOptions<T>): Promise<T> {
    const entity = await this.repository.findOne({
      ...options,
      where: { id } as FindOptionsWhere<T>,
    });

    if (!entity) {
      throw new NotFoundException(
        `${this.repository.metadata.name} with id "${id}" not found`,
      );
    }

    return entity;
  }

  async create(dto: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create(dto);
    return this.repository.save(entity);
  }

  async update(id: string, dto: DeepPartial<T>): Promise<T> {
    const entity = await this.findOneById(id);
    const merged = this.repository.merge(entity, dto);
    return this.repository.save(merged);
  }

  /** Soft-delete (sets deletedAt). */
  async remove(id: string): Promise<void> {
    const entity = await this.findOneById(id);
    await this.repository.softRemove(entity);
  }

  /** Permanent delete. */
  async hardRemove(id: string): Promise<void> {
    const entity = await this.findOneById(id, { withDeleted: true });
    await this.repository.remove(entity);
  }

  async existsById(id: string): Promise<boolean> {
    const count = await this.repository.count({
      where: { id } as FindOptionsWhere<T>,
    });
    return count > 0;
  }
}
