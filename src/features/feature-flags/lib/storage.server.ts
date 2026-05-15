import fs from 'node:fs';
import path from 'node:path';
import { getDefaultFlags } from '../model/registry';

const FLAGS_DIR = path.join(process.cwd(), 'data');
const FLAGS_FILE = path.join(FLAGS_DIR, 'feature-flags.json');
const DEFAULT_FILE = path.join(FLAGS_DIR, 'feature-flags.default.json');

let writeMutex = Promise.resolve();

export const withFlagsWriteMutex = async <T>(fn: () => T): Promise<T> => {
  const prev = writeMutex;
  let release: () => void;

  writeMutex = new Promise((r) => {
    release = r;
  });

  await prev;

  try {
    return fn();
  } finally {
    release!();
  }
};

export const readFeatureFlags = (): Record<string, boolean> => {
  const defaults = getDefaultFlags();

  try {
    if (fs.existsSync(FLAGS_FILE)) {
      const raw = fs.readFileSync(FLAGS_FILE, 'utf-8');

      return { ...defaults, ...JSON.parse(raw) };
    }

    if (fs.existsSync(DEFAULT_FILE)) {
      const raw = fs.readFileSync(DEFAULT_FILE, 'utf-8');

      return { ...defaults, ...JSON.parse(raw) };
    }
  } catch {
    /* fallback to defaults */
  }

  return defaults;
};

export const writeFeatureFlags = (flags: Record<string, boolean>): void => {
  if (!fs.existsSync(FLAGS_DIR)) {
    fs.mkdirSync(FLAGS_DIR, { recursive: true });
  }

  fs.writeFileSync(FLAGS_FILE, JSON.stringify(flags, null, 2), 'utf-8');
};
