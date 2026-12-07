import { NextResponse } from 'next/server';
import { createId, mutateDb, readDb } from '@/lib/db';
import { requireApiUser } from '@/lib/session';

export async function GET() {
  const { user, errorStatus, errorMessage } = await requireApiUser();
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }
  const db = await readDb();
  return NextResponse.json({ lessons: db.lessons });
}

export async function POST(request) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['professor', 'admin']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  try {
    const body = await request.json();
    const courseId = String(body?.courseId || '').trim();
    const chapter = String(body?.chapter || 'Chapitre').trim();
    const title = String(body?.title || '').trim();
    const summary = String(body?.summary || '').trim();
    const content = String(body?.content || '').trim();
    const durationMinutes = Number(body?.durationMinutes || 45);
    const resourceLabel = String(body?.resourceLabel || '').trim();
    const resourceUrl = String(body?.resourceUrl || '').trim();
    const published = body?.published !== false;

    if (!courseId || !title || !summary || !content) {
      return NextResponse.json(
        { error: 'Module, titre, résumé et contenu pédagogique sont obligatoires.' },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      const course = db.courses.find((c) => c.id === courseId);
      if (!course) {
        return { badRequest: 'Module introuvable.' };
      }
      if (user.role === 'professor' && course.professorId !== user.id) {
        return { forbidden: 'Vous ne pouvez publier des leçons que dans vos propres modules.' };
      }

      const now = new Date().toISOString();
      const lesson = {
        id: createId('les'),
        courseId,
        professorId: course.professorId,
        chapter,
        title,
        summary,
        content,
        durationMinutes: Number.isFinite(durationMinutes) ? Math.max(5, durationMinutes) : 45,
        resourceLabel,
        resourceUrl,
        published,
        createdAt: now,
        updatedAt: now
      };
      db.lessons.push(lesson);
      return { lesson };
    });

    if (result.badRequest) {
      return NextResponse.json({ error: result.badRequest }, { status: 400 });
    }
    if (result.forbidden) {
      return NextResponse.json({ error: result.forbidden }, { status: 403 });
    }

    return NextResponse.json({ lesson: result.lesson }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Données de leçon invalides.' }, { status: 400 });
  }
}
