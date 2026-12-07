import { NextResponse } from 'next/server';
import { createId, mutateDb } from '@/lib/db';
import { requireApiUser } from '@/lib/session';

export async function POST(request) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['student']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  try {
    const body = await request.json();
    const lessonId = String(body?.lessonId || '').trim();
    if (!lessonId) {
      return NextResponse.json({ error: 'Identifiant de leçon manquant.' }, { status: 400 });
    }

    const result = await mutateDb((db) => {
      const lesson = db.lessons.find((l) => l.id === lessonId && l.published);
      if (!lesson) return { notFound: true };

      let entry = db.lessonProgress.find(
        (p) => p.studentId === user.id && p.lessonId === lessonId
      );

      if (!entry) {
        entry = {
          id: createId('prg'),
          studentId: user.id,
          lessonId,
          completed: Boolean(body.completed),
          completedAt: body.completed ? new Date().toISOString() : null,
          note: String(body.note || '').trim()
        };
        db.lessonProgress.push(entry);
      } else {
        if (typeof body.completed === 'boolean') {
          entry.completed = body.completed;
          entry.completedAt = body.completed ? new Date().toISOString() : null;
        }
        if (body.note !== undefined) {
          entry.note = String(body.note).trim();
        }
      }

      return { progress: entry };
    });

    if (result.notFound) {
      return NextResponse.json({ error: 'Leçon introuvable.' }, { status: 404 });
    }

    return NextResponse.json({ progress: result.progress });
  } catch {
    return NextResponse.json({ error: 'Erreur de sauvegarde.' }, { status: 400 });
  }
}
