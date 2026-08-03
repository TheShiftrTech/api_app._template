import { registerAs } from '@nestjs/config';
import { join } from 'path';
import { DataSourceOptions } from 'typeorm';
import { SnakeNamingStrategy } from '../../database/naming/snake-naming.strategy';

export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  schema: string;
  typeOrm: DataSourceOptions;
}

export const databaseConfig = registerAs('database', (): DatabaseConfig => {
  const host = process.env.DB_HOST ?? 'localhost';
  const port = Number(process.env.DB_PORT ?? 5432);
  const username = process.env.DB_USERNAME ?? 'postgres';
  const password = process.env.DB_PASSWORD ?? 'postgres';
  const database = process.env.DB_DATABASE ?? 'template';
  const schema = process.env.DB_SCHEMA ?? 'public';
  const nodeEnv = process.env.NODE_ENV ?? 'development';

  return {
    host,
    port,
    username,
    password,
    database,
    schema,
    typeOrm: {
      type: 'postgres',
      host,
      port,
      username,
      password,
      database,
      schema,
      namingStrategy: new SnakeNamingStrategy(),
      entities: [
        join(
          __dirname,
          '..',
          '..',
          'database',
          'entities',
          '**',
          '*.entity.{ts,js}',
        ),
      ],
      migrations: [
        join(__dirname, '..', '..', 'database', 'migrations', '*.{ts,js}'),
      ],
      subscribers: [
        join(__dirname, '..', '..', 'database', 'subscribers', '*.{ts,js}'),
      ],
      synchronize: false,
      logging: nodeEnv === 'development',
      migrationsRun: process.env.DB_MIGRATIONS_RUN === 'true',
    },
  };
});
