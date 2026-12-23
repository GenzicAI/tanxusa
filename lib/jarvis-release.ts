/**
 * The Jarvis Desktop Assistant installer offered on this site.
 *
 * New release: upload the installer to the Blob store under a new versioned
 * name, then change every value here together. /download/jarvis and
 * /jarvis/version.json (read by the app's "Check for updates" button) both
 * follow this file.
 */
export const JARVIS_RELEASE = {
  version: '1.1.3',
  url: 'https://6fktqbtlzabzeyq5.public.blob.vercel-storage.com/jarvis/1.1.3/Jarvis-Desktop-Assistant-Setup.exe',
  sizeMb: 42,
  sha256: '5d942ede53aa2c8ab54be4d8496d94401603ef4237539062d853a9aab5156a5c',
} as const;

/** Stable public address. It never changes; where it leads does. */
export const JARVIS_DOWNLOAD_PATH = '/download/jarvis';

export const JARVIS_DOWNLOAD_NOTE = 'Windows installer — runs fully offline for your files.';
