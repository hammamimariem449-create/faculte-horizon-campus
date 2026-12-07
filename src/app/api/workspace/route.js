import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';
import { requireApiUser } from '@/lib/session';
import { buildWorkspaceData } from '@/lib/workspace';

export async function GET() {
  const { user, errorStatus, errorMessage } = await requireApiUser();
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }
  const db = await readDb();
  return NextResponse.json(buildWorkspaceData(db, user));
}
