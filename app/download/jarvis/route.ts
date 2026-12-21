import { NextResponse } from 'next/server';
import { JARVIS_RELEASE } from '@/lib/jarvis-release';

export const dynamic = 'force-dynamic';

/** Sends visitors to the current installer. Not cached, so a new release
 *  reaches everyone at once. */
export function GET() {
  // JARVIS_INSTALLER_URL is only for trying the download on a local machine.
  const url = process.env.JARVIS_INSTALLER_URL || JARVIS_RELEASE.url;
  if (!url) {
    return new NextResponse('The Jarvis download is not available right now.', { status: 503 });
  }
  return NextResponse.redirect(url, { status: 302, headers: { 'Cache-Control': 'no-store' } });
}
