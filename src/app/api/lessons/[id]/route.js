import { NextResponse } from 'next/server';
import { mutateDb } from '@/lib/db';
import { requireApiUser } from '@/lib/session';

export async function PATCH(request, { params }) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['professor', 'admin']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const result = await mutateDb((db) => {
      const lesson = db.lessons.find((l) => l.id === id);
      if (!lesson) return { notFound: true };
      if (user.role === 'professor' && lesson.professorId !== user.id) {
        return { forbidden: 'Vous ne pouvez modifier que vos propres leçons.' };
      }

      if (body.courseId !== undefined) {
        const course = db.courses.find((c) => c.id === body.courseId);
        if (!course) return { badRequest: 'Module introuvable.' };
        if (user.role === 'professor' && course.professorId !== user.id) {
          return { forbidden: 'Ce module ne vous est pas attribué.' };
        }
        lesson.courseId = course.id;
      }

      if (body.chapter !== undefined) lesson.chapter = String(body.chapter).trim();
      if (body.title !== undefined) lesson.title = String(body.title).trim();
      if (body.summary !== undefined) lesson.summary = String(body.summary).trim();
      if (body.content !== undefined) lesson.content = String(body.content).trim();
      if (body.durationMinutes !== undefined) {
        lesson.durationMinutes = Math.max(5, Number(body.durationMinutes) || 45);
      }
      if (body.resourceLabel !== undefined) lesson.resourceLabel = String(body.resourceLabel).trim();
      if (body.resourceUrl !== undefined) lesson.resourceUrl = String(body.resourceUrl).trim();
      if (typeof body.published === 'boolean') lesson.published = body.published;
      lesson.updatedAt = new Date().toISOString();

      return { lesson };
    });

    if (result.notFound) {
      return NextResponse.json({ error: 'Leçon introuvable.' }, { status: 404 });
    }
    if (result.forbidden) {
      return NextResponse.json({ error: result.forbidden }, { status: 403 });
    }
    if (result.badRequest) {
      return NextResponse.json({ error: result.badRequest }, { status: 400 });
    }

    return NextResponse.json({ lesson: result.lesson });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la mise à jour.' }, { status: 400 });
  }
}

export async function DELETE(_request, { params }) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['professor', 'admin']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  const { id } = await params;
  const result = await mutateDb((db) => {
    const idx = db.lessons.findIndex((l) => l.id === id);
    if (idx === -1) return { notFound: true };
    if (user.role === 'professor' && db.lessons[idx].professorId !== user.id) {
      return { forbidden: 'Vous ne pouvez supprimer que vos propres leçons.' };
    }
    db.lessons.splice(idx, 1);
    db.lessonProgress = db.lessonProgress.filter((p) => p.lessonId !== id);
    return { deletedId: id };
  });

  if (result.notFound) {
    return NextResponse.json({ error: 'Leçon introuvable.' }, { status: 404 });
  }
  if (result.forbidden) {
    return NextResponse.json({ error: result.forbidden }, { status: 403 });
  }

  return NextResponse.json(result);
}
