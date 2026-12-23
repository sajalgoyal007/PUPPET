import fs from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';

const projectRoot = process.cwd();
const envPath = path.join(projectRoot, '.env.local');
const envExamplePath = path.join(projectRoot, 'env.local.example');

function fail(message) {
  console.error(message);
  process.exit(1);
}

const majorVersion = Number.parseInt(process.versions.node.split('.')[0], 10);
if (Number.isNaN(majorVersion) || majorVersion < 22) {
  fail(`Node.js 22 or newer is required. Current version: ${process.versions.node}`);
}

if (!process.env.npm_config_user_agent?.includes('pnpm')) {
  fail('Run this repo with pnpm so installs and scripts stay consistent.');
}

if (!fs.existsSync(envExamplePath)) {
  fail('Missing env.local.example. Restore the tracked template before continuing.');
}

const local = fs.existsSync(envPath) ? parseEnv(fs.readFileSync(envPath, 'utf8')) : {};
const keys = ['NEXT_PUBLIC_AGORA_APP_ID', 'NEXT_AGORA_APP_CERTIFICATE'];
const missing = keys.filter(key => !(process.env[key] ?? local[key])?.trim());
if (missing.length && process.argv.includes('--voice')) {
  fail('Voice mode needs ' + missing.join(' and '));
}
console.log(missing.length
  ? 'Practice mode ready. Live voice is disabled until both Agora values are set.'
  : 'Voice configuration present. Live access has not been tested.');
