import { NextResponse } from 'next/server';
import { ARC_RELEASE } from '@/lib/arc-release';

/** Read by "Check for updates" inside ARC, only when the user presses it. */
export function GET() {
  return NextResponse.json(
    { version: ARC_RELEASE.version, sha256: ARC_RELEASE.sha256 },
    { headers: { 'Cache-Control': 'public, max-age=300' } }
  );
}
