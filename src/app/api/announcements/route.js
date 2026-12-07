import { NextResponse } from 'next/server';
import { createId, mutateDb, readDb } from '@/lib/db';
import { requireApiUser } from '@/lib/session';

export async function GET() {
  const { user, errorStatus, errorMessage } = await requireApiUser();
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }
  const db = await readDb();
  return NextResponse.json({ announcements: db.announcements });
}

export async function POST(request) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['admin', 'professor']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  try {
    const body = await request.json();
    const title = String(body?.title || '').trim();
    const category = String(body?.category || 'Événement').trim();
    const tag = String(body?.tag || 'Faculté').trim();
    const sponsorOrSource = String(
      body?.sponsorOrSource ||
        (user.role === 'admin' ? 'Direction de la Faculté' : user.name)
    ).trim();
    const eventDate = String(body?.eventDate || '').trim();
    const targetAudience = ['all', 'students', 'professors'].includes(body?.targetAudience)
      ? body.targetAudience
      : 'all';
    const pinned = user.role === 'admin' ? Boolean(body?.pinned) : false;
    const summary = String(body?.summary || '').trim();
    const content = String(body?.content || summary).trim();
    const ctaLabel = String(body?.ctaLabel || 'En savoir plus').trim();

    if (!title || !summary) {
      return NextResponse.json(
        { error: 'Le titre et le résumé de la publicité sont obligatoires.' },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      const announcement = {
        id: createId('ann'),
        title,
        category,
        tag,
        sponsorOrSource,
        eventDate,
        targetAudience,
        pinned,
        summary,
        content,
        ctaLabel,
        createdBy: user.id,
        createdAt: new Date().toISOString()
      };
      db.announcements.push(announcement);
      return { announcement };
    });

    return NextResponse.json({ announcement: result.announcement }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Données invalides.' }, { status: 400 });
  }
}
