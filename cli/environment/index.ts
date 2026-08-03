import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(__dirname, '../..');
const ENV_PATH = path.join(ROOT, '.env');
const EXAMPLE_PATH = path.join(ROOT, '.env.example');

const KEY_LINE = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/;

function parseInlineCommentsFromExample(content: string): Map<string, string> {
  const map = new Map<string, string>();

  for (const line of content.split('\n')) {
    const match = line.match(KEY_LINE);
    if (!match) {
      continue;
    }

    const hashIndex = match[2].indexOf('#');
    if (hashIndex === -1) {
      continue;
    }

    map.set(match[1], ` ${match[2].slice(hashIndex).trimEnd()}`);
  }

  return map;
}

export function syncEnvToExample(): void {
  if (!fs.existsSync(ENV_PATH)) {
    console.warn('Skipping .env.example sync: .env not found at project root.');
    return;
  }

  const envContent = fs.readFileSync(ENV_PATH, 'utf8');
  const inlineComments = fs.existsSync(EXAMPLE_PATH)
    ? parseInlineCommentsFromExample(fs.readFileSync(EXAMPLE_PATH, 'utf8'))
    : new Map<string, string>();

  const lines: string[] = [];

  for (const line of envContent.split('\n')) {
    const trimmed = line.trimEnd();

    if (!trimmed || trimmed.startsWith('#')) {
      lines.push(trimmed);
      continue;
    }

    const match = trimmed.match(KEY_LINE);
    if (!match) {
      lines.push(trimmed);
      continue;
    }

    const key = match[1];
    const suffix = inlineComments.get(key) ?? '';
    lines.push(`${key}=''${suffix}`);
  }

  const output = lines.join('\n');
  fs.writeFileSync(
    EXAMPLE_PATH,
    output.endsWith('\n') ? output : `${output}\n`,
  );
}

if (require.main === module) {
  syncEnvToExample();
  console.log('Synced .env keys to .env.example (values cleared).');
}
