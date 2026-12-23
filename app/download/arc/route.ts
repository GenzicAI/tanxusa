import { NextResponse } from 'next/server';
import { ARC_RELEASE } from '@/lib/arc-release';

export const dynamic = 'force-dynamic';

/** Sends visitors to the current installer. Not cached, so a new release
 *  reaches everyone at once. */
export function GET() {
  // ARC_INSTALLER_URL is only for trying the download on a local machine.
  const url = process.env.ARC_INSTALLER_URL || ARC_RELEASE.url;
  if (!url) {
    return new NextResponse('The ARC download is not available right now.', { status: 503 });
  }
  return NextResponse.redirect(url, { status: 302, headers: { 'Cache-Control': 'no-store' } });
}
