/**
 * The Jarvis Desktop Assistant installer offered on this site.
 *
 * New release: upload the installer to the Blob store under a new versioned
 * name, then change every value here together. /download/jarvis and
 * /jarvis/version.json (read by the app's "Check for updates" button) both
 * follow this file.
 */
export const JARVIS_RELEASE = {
  version: '1.1.5',
  url: 'https://6fktqbtlzabzeyq5.public.blob.vercel-storage.com/jarvis/1.1.5/Jarvis-Desktop-Assistant-Setup.exe',
  sizeMb: 42,
  sha256: '9099f834dca540af3449ffda6a3a1ac431ec14cb35cb9b23e080a5f3c1917f44',
} as const;

/** Stable public address. It never changes; where it leads does. */
export const JARVIS_DOWNLOAD_PATH = '/download/jarvis';

export const JARVIS_DOWNLOAD_NOTE = 'Windows installer — runs fully offline for your files.';
