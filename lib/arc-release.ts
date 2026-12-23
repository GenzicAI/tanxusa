/**
 * The Genzic ARC installer offered on this site (called Jarvis Desktop Assistant up to 1.1.5).
 *
 * New release: upload the installer to the Blob store under a new versioned
 * name, change every value here together, and add the same version at
 * arc.genzic.ai/mcp > Versions, which is where people download it. Copies up
 * to 1.2.0 read /arc/version.json (or the older /jarvis one) when somebody
 * presses "Check for updates"; later copies ask arc.genzic.ai.
 */
export const ARC_RELEASE = {
  version: '1.3.0',
  url: 'https://6fktqbtlzabzeyq5.public.blob.vercel-storage.com/arc/1.3.0/ARC-Setup.exe',
  sizeMb: 42,
  sha256: '8279108fded68753c7f5667d14d07e98a83e9b1dbfcc3574f306370cb02a814f',
} as const;

/** ARC's own site: people sign up there, get their license key by email and download. */
export const ARC_SITE = 'https://arc.genzic.ai/#checkout';

/** Stable public address. It never changes; where it leads does. */
export const ARC_DOWNLOAD_PATH = '/download/arc';

export const ARC_DOWNLOAD_NOTE = '14 days free, then $9.99 a month. Your files stay on your computer.';
