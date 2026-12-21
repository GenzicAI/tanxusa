import { NextResponse } from 'next/server';
import { JARVIS_RELEASE } from '@/lib/jarvis-release';

/** Read by "Check for updates" inside Jarvis, only when the user presses it. */
export function GET() {
  return NextResponse.json(
    { version: JARVIS_RELEASE.version, sha256: JARVIS_RELEASE.sha256 },
    { headers: { 'Cache-Control': 'public, max-age=300' } }
  );
}
