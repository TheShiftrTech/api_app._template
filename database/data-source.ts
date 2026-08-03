import 'reflect-metadata';
import { config } from 'dotenv';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { SnakeNamingStrategy } from './naming/snake-naming.strategy';

const rootDir = join(__dirname, '..');
config({ path: join(rootDir, '.env') });

const isCompiled = __filename.endsWith('.js');
const appRoot = isCompiled ? join(__dirname, '..') : rootDir;

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  database: process.env.DB_DATABASE ?? 'template',
  schema: process.env.DB_SCHEMA ?? 'public',
  namingStrategy: new SnakeNamingStrategy(),
  entities: [join(appRoot, 'database', 'entities', '**', '*.entity.{ts,js}')],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  subscribers: [join(__dirname, 'subscribers', '*.{ts,js}')],
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
});
