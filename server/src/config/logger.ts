import { env } from './env';

type Level = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_ORDER: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const MIN_LEVEL: number = env.isProduction ? LEVEL_ORDER.info : LEVEL_ORDER.debug;

const COLORS: Record<Level, string> = {
  debug: '\x1b[90m',
  info: '\x1b[36m',
  warn: '\x1b[33m',
  error: '\x1b[31m',
};
const RESET = '\x1b[0m';

function write(level: Level, message: string, meta?: unknown): void {
  if (LEVEL_ORDER[level] < MIN_LEVEL) return;

  const timestamp = new Date().toISOString();

  if (env.isProduction) {
    // Structured single-line JSON — friendly to log aggregators.
    const payload: Record<string, unknown> = { timestamp, level, message };
    if (meta !== undefined) payload.meta = meta;
    process.stdout.write(`${JSON.stringify(payload)}\n`);
    return;
  }

  const label = `${COLORS[level]}${level.toUpperCase().padEnd(5)}${RESET}`;
  const line = `${timestamp} ${label} ${message}`;
  process.stdout.write(meta === undefined ? `${line}\n` : `${line} ${safeStringify(meta)}\n`);
}

function safeStringify(value: unknown): string {
  try {
    return typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export const logger = {
  debug: (message: string, meta?: unknown) => write('debug', message, meta),
  info: (message: string, meta?: unknown) => write('info', message, meta),
  warn: (message: string, meta?: unknown) => write('warn', message, meta),
  error: (message: string, meta?: unknown) => write('error', message, meta),
};
