import { Column, Entity } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity({ name: 'animalss' })
export class Animals extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name!: string;
}
