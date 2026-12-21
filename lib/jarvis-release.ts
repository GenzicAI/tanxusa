/**
 * The Jarvis Desktop Assistant installer offered on this site.
 *
 * New release: upload the installer to the Blob store under a new versioned
 * name, then change every value here together. /download/jarvis and
 * /jarvis/version.json (read by the app's "Check for updates" button) both
 * follow this file.
 */
export const JARVIS_RELEASE = {
  version: '1.1.1',
  url: 'https://6fktqbtlzabzeyq5.public.blob.vercel-storage.com/jarvis/1.1.1/Jarvis-Desktop-Assistant-Setup.exe',
  sizeMb: 42,
  sha256: 'f4b85e93f6b02313ed6937ff7eee492aa48cb126966365577ff176ab9f3741f4',
} as const;

/** Stable public address. It never changes; where it leads does. */
export const JARVIS_DOWNLOAD_PATH = '/download/jarvis';

export const JARVIS_DOWNLOAD_NOTE = 'Windows installer — runs fully offline for your files.';
