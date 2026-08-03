import { DataSource } from 'typeorm';

export interface InMemoryRedisClient {
  status: string;
  connect: jest.Mock;
  quit: jest.Mock;
  ping: jest.Mock;
  get: jest.Mock;
  set: jest.Mock;
  del: jest.Mock;
  clear: () => void;
}

export function createInMemoryRedisClient(): InMemoryRedisClient {
  const store = new Map<string, string>();

  return {
    status: 'ready',
    connect: jest.fn().mockResolvedValue(undefined),
    quit: jest.fn().mockResolvedValue(undefined),
    ping: jest.fn().mockResolvedValue('PONG'),
    get: jest.fn(async (key: string) => store.get(key) ?? null),
    set: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
      return 'OK';
    }),
    del: jest.fn(async (key: string) => {
      return store.delete(key) ? 1 : 0;
    }),
    clear: () => store.clear(),
  };
}

export const mockDataSource = {
  isInitialized: true,
  options: { type: 'postgres' },
  manager: {},
  query: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
  destroy: jest.fn().mockResolvedValue(undefined),
  entityMetadatas: [],
  getRepository: jest.fn(),
} as unknown as DataSource;

export const mockQueue = {
  add: jest.fn().mockResolvedValue({ id: 'job-1' }),
  close: jest.fn().mockResolvedValue(undefined),
  obliterate: jest.fn(),
  drain: jest.fn(),
};
