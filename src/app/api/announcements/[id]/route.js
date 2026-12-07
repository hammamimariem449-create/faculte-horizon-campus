import { NextResponse } from 'next/server';
import { mutateDb } from '@/lib/db';
import { requireApiUser } from '@/lib/session';

export async function PATCH(request, { params }) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['admin', 'professor']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const result = await mutateDb((db) => {
      const ann = db.announcements.find((a) => a.id === id);
      if (!ann) return { notFound: true };
      if (user.role === 'professor' && ann.createdBy !== user.id) {
        return { forbidden: 'Vous ne pouvez modifier que vos propres annonces.' };
      }

      if (body.title !== undefined) ann.title = String(body.title).trim();
      if (body.category !== undefined) ann.category = String(body.category).trim();
      if (body.tag !== undefined) ann.tag = String(body.tag).trim();
      if (body.sponsorOrSource !== undefined) {
        ann.sponsorOrSource = String(body.sponsorOrSource).trim();
      }
      if (body.eventDate !== undefined) ann.eventDate = String(body.eventDate).trim();
      if (body.targetAudience !== undefined) ann.targetAudience = body.targetAudience;
      if (typeof body.pinned === 'boolean' && user.role === 'admin') {
        ann.pinned = body.pinned;
      }
      if (body.summary !== undefined) ann.summary = String(body.summary).trim();
      if (body.content !== undefined) ann.content = String(body.content).trim();
      if (body.ctaLabel !== undefined) ann.ctaLabel = String(body.ctaLabel).trim();

      return { announcement: ann };
    });

    if (result.notFound) {
      return NextResponse.json({ error: 'Annonce introuvable.' }, { status: 404 });
    }
    if (result.forbidden) {
      return NextResponse.json({ error: result.forbidden }, { status: 403 });
    }

    return NextResponse.json({ announcement: result.announcement });
  } catch {
    return NextResponse.json({ error: 'Erreur de mise à jour.' }, { status: 400 });
  }
}

export async function DELETE(_request, { params }) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['admin', 'professor']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  const { id } = await params;
  const result = await mutateDb((db) => {
    const idx = db.announcements.findIndex((a) => a.id === id);
    if (idx === -1) return { notFound: true };
    if (user.role === 'professor' && db.announcements[idx].createdBy !== user.id) {
      return { forbidden: 'Vous ne pouvez supprimer que vos propres annonces.' };
    }
    db.announcements.splice(idx, 1);
    return { deletedId: id };
  });

  if (result.notFound) {
    return NextResponse.json({ error: 'Annonce introuvable.' }, { status: 404 });
  }
  if (result.forbidden) {
    return NextResponse.json({ error: result.forbidden }, { status: 403 });
  }

  return NextResponse.json(result);
}
