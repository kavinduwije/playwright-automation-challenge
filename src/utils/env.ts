import fs from 'fs';
import path from 'path';
type Config = {
  baseUrl: string;
  timeout?: number;
  viewport?: {width:number;height:number};
  retries?: number;
  workers?: number;
  credentials?: {user:string; password:string};
};

function readJsonSafe(p: string): any {
  try {
    if (fs.existsSync(p)) {
      const raw = fs.readFileSync(p, 'utf-8');
      return JSON.parse(raw);
    }
  } catch {}
  return {};
}

function parseListEnv(name: string): string[] | undefined {
  const v = process.env[name];
  if (!v) return undefined;
  return v.split(',').map(s => s.trim()).filter(Boolean);
}

export function getRuntimeConfig(): { 
  config: Config, 
  source: 'cli-env' | 'config-file' | 'default'
} {
  // ENV selection
  const envName = (process.env.ENV_NAME || '').toLowerCase(); // local | staging | production
  const configDir = path.resolve(process.cwd(), 'src', 'config');
  const envMapPath = path.join(configDir, 'environments.json');
  const envMap = readJsonSafe(envMapPath) as Record<string, string>;

  // Primary: CLI env vars (preferred)
  const cliBaseUrlOverride = process.env.BASE_URL || process.env.baseUrl; // highest precedence
  const cliUser = process.env.USER_EMAIL || process.env.USERNAME;
  const cliPass = process.env.USER_PASSWORD || process.env.PASSWORD;
  const cliTimeout = process.env.TIMEOUT ? Number(process.env.TIMEOUT) : undefined;

  // Secondary: config file (local.json > default.json)
  const localPath = path.join(configDir, 'local.json');
  const defaultPath = path.join(configDir, 'default.json');
  const fileCfg = { ...readJsonSafe(defaultPath), ...readJsonSafe(localPath) } as Config;

  // Resolve baseUrl precedence: BASE_URL override > ENV_NAME mapping > file config > default
  const envBase = envName && envMap[envName] ? envMap[envName] : undefined;
  const baseUrl = cliBaseUrlOverride || envBase || fileCfg.baseUrl || 'https://playwright.dev/';

  let source: 'cli-env' | 'config-file' | 'default' = 'default';
  const merged: Config = {
    baseUrl,
    timeout: cliTimeout ?? fileCfg.timeout ?? 30000,
    viewport: fileCfg.viewport ?? { width: 1280, height: 800 },
    retries: fileCfg.retries ?? 1,
    workers: fileCfg.workers ?? 4,
    credentials: {
      user: cliUser || fileCfg.credentials?.user || 'demo@example.com',
      password: cliPass || fileCfg.credentials?.password || 'secret'
    }
  };
  if (cliBaseUrlOverride || cliUser || cliPass || cliTimeout || envName) {
    source = 'cli-env';
  } else if (Object.keys(fileCfg).length > 0) {
    source = 'config-file';
  }
  return { config: merged, source };
}

export function getBrowsersFromEnv(): Array<'chromium' | 'firefox' | 'webkit'> {
  const list = parseListEnv('BROWSERS');
  if (!list) return ['chromium', 'firefox', 'webkit'];
  const allowed = new Set(['chromium', 'firefox', 'webkit']);
  return list.filter(b => allowed.has(b as any)) as any;
}
