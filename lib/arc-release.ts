/**
 * The Genzic ARC installer offered on this site (called Jarvis Desktop Assistant up to 1.1.5).
 *
 * New release: upload the installer to the Blob store under a new versioned
 * name, then change every value here together. /download/arc and
 * /arc/version.json (read by the app's "Check for updates" button) both
 * follow this file, and so do the old /jarvis addresses, which copies up to
 * 1.1.5 still ask.
 */
export const ARC_RELEASE = {
  version: '1.2.0',
  url: 'https://6fktqbtlzabzeyq5.public.blob.vercel-storage.com/arc/1.2.0/ARC-Setup.exe',
  sizeMb: 42,
  sha256: '09683b0d98db1c66844ee5bb74fc21e5e5b8ee5c17a4a6503807f51f7ef2cf93',
} as const;

/** Stable public address. It never changes; where it leads does. */
export const ARC_DOWNLOAD_PATH = '/download/arc';

export const ARC_DOWNLOAD_NOTE = 'Windows installer — runs fully offline for your files.';
