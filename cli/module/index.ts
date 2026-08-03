import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(__dirname, '../..');

function toKebab(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

function toPascal(name: string): string {
  return toKebab(name)
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function toCamel(name: string): string {
  const pascal = toPascal(name);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function writeFile(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (fs.existsSync(filePath)) {
    throw new Error(`Refusing to overwrite existing file: ${filePath}`);
  }
  fs.writeFileSync(filePath, content.endsWith('\n') ? content : `${content}\n`);
}

function appendEntityExport(pascal: string, kebab: string): void {
  const indexPath = path.join(ROOT, 'database/entities/index.ts');
  const exportLine = `export { ${pascal} } from './${kebab}.entity';`;
  const current = fs.existsSync(indexPath)
    ? fs.readFileSync(indexPath, 'utf8')
    : '';

  if (current.includes(exportLine)) {
    return;
  }

  const next = current.trimEnd() + '\n' + exportLine + '\n';
  fs.writeFileSync(indexPath, next);
}

export function scaffoldModule(rawName: string): void {
  const kebab = toKebab(rawName);
  const pascal = toPascal(rawName);
  const camel = toCamel(rawName);

  if (!kebab || !/^[a-z][a-z0-9-]*$/.test(kebab)) {
    throw new Error(
      'Module name must start with a letter and contain only letters, numbers, dashes.',
    );
  }

  const moduleDir = path.join(ROOT, 'src/modules', kebab);
  const entityPath = path.join(ROOT, 'database/entities', `${kebab}.entity.ts`);

  writeFile(
    entityPath,
    `import { Column, Entity } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity({ name: '${kebab}s' })
export class ${pascal} extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name!: string;
}
`,
  );

  writeFile(
    path.join(moduleDir, `${kebab}.service.ts`),
    `import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '@core/base';
import { ${pascal} } from '@entities/${kebab}.entity';

@Injectable()
export class ${pascal}Service extends BaseService<${pascal}> {
  constructor(
    @InjectRepository(${pascal})
    repository: Repository<${pascal}>,
  ) {
    super(repository);
  }
}
`,
  );

  writeFile(
    path.join(moduleDir, `${kebab}.controller.ts`),
    `import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BaseCrudController } from '@core/base';
import { ${pascal} } from '@entities/${kebab}.entity';
import { ${pascal}Service } from './${kebab}.service';

@ApiTags('${pascal}s')
@Controller('${kebab}s')
export class ${pascal}Controller extends BaseCrudController<${pascal}> {
  constructor(${camel}Service: ${pascal}Service) {
    super(${camel}Service);
  }

  @Get()
  @ApiOperation({ summary: 'List ${kebab}s' })
  @ApiOkResponse({ description: 'List of ${kebab}s' })
  findAll(): Promise<${pascal}[]> {
    return this.service.findAll();
  }
}
`,
  );

  writeFile(
    path.join(moduleDir, `${kebab}.module.ts`),
    `import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ${pascal} } from '@entities/${kebab}.entity';
import { ${pascal}Controller } from './${kebab}.controller';
import { ${pascal}Service } from './${kebab}.service';

@Module({
  imports: [TypeOrmModule.forFeature([${pascal}])],
  controllers: [${pascal}Controller],
  providers: [${pascal}Service],
  exports: [${pascal}Service],
})
export class ${pascal}Module {}
`,
  );

  writeFile(path.join(moduleDir, 'dto', `.gitkeep`), '');

  appendEntityExport(pascal, kebab);

  console.log(`Scaffolded module "${pascal}"`);
  console.log(`  entity: database/entities/${kebab}.entity.ts`);
  console.log(`  module: src/modules/${kebab}/`);
  console.log('');
  console.log('Next steps:');
  console.log(`  1. Import ${pascal}Module in src/app.module.ts imports array`);
  console.log(
    `  2. Generate a migration: npm run migration:generate -- database/migrations/Create${pascal}sTable`,
  );
}

if (require.main === module) {
  const name = process.argv[2];
  if (!name) {
    console.error('Usage: npm run cli:module -- <module-name>');
    process.exit(1);
  }

  try {
    scaffoldModule(name);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
