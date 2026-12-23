import { NextResponse } from 'next/server';
import { ARC_SITE } from '@/lib/arc-release';

export const dynamic = 'force-dynamic';

/** Sends visitors to ARC's own site, where the download comes with a license key. */
export function GET() {
  return NextResponse.redirect(ARC_SITE, { status: 302, headers: { 'Cache-Control': 'no-store' } });
}
