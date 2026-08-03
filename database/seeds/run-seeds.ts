import 'reflect-metadata';
import { config } from 'dotenv';
import { join } from 'path';
import dataSource from '../data-source';

config({ path: join(__dirname, '..', '..', '.env') });

async function runSeeds(): Promise<void> {
  await dataSource.initialize();

  try {
    const { seeds } = await import('./index');
    for (const seed of seeds) {
      await seed.run(dataSource);
    }
    console.log('Seeds completed successfully');
  } finally {
    await dataSource.destroy();
  }
}

void runSeeds().catch((error: unknown) => {
  console.error('Seed run failed', error);
  process.exit(1);
});
