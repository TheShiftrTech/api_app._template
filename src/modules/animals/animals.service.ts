import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '@core/base';
import { Animals } from '@entities/animals.entity';

@Injectable()
export class AnimalsService extends BaseService<Animals> {
  constructor(
    @InjectRepository(Animals)
    repository: Repository<Animals>,
  ) {
    super(repository);
  }
}
