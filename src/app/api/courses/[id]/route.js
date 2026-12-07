import { NextResponse } from 'next/server';
import { mutateDb } from '@/lib/db';
import { requireApiUser } from '@/lib/session';

export async function DELETE(_request, { params }) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['admin']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  const { id } = await params;
  const result = await mutateDb((db) => {
    const idx = db.courses.findIndex((c) => c.id === id);
    if (idx === -1) return { notFound: true };
    db.courses.splice(idx, 1);
    db.schedules = db.schedules.filter((s) => s.courseId !== id);
    const removedLessonIds = new Set(
      db.lessons.filter((l) => l.courseId === id).map((l) => l.id)
    );
    db.lessons = db.lessons.filter((l) => l.courseId !== id);
    db.lessonProgress = db.lessonProgress.filter(
      (p) => !removedLessonIds.has(p.lessonId)
    );
    return { deletedId: id };
  });

  if (result.notFound) {
    return NextResponse.json({ error: 'Module introuvable.' }, { status: 404 });
  }

  return NextResponse.json(result);
}
