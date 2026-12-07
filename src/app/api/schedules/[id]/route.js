import { NextResponse } from 'next/server';
import { findScheduleConflict, mutateDb } from '@/lib/db';
import { requireApiUser } from '@/lib/session';

export async function PATCH(request, { params }) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['admin']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const result = await mutateDb((db) => {
      const slot = db.schedules.find((s) => s.id === id);
      if (!slot) return { notFound: true };

      const updated = {
        ...slot,
        courseId: body.courseId !== undefined ? String(body.courseId).trim() : slot.courseId,
        day: body.day !== undefined ? String(body.day).trim() : slot.day,
        startTime: body.startTime !== undefined ? String(body.startTime).trim() : slot.startTime,
        endTime: body.endTime !== undefined ? String(body.endTime).trim() : slot.endTime,
        room: body.room !== undefined ? String(body.room).trim() : slot.room,
        sessionType:
          body.sessionType !== undefined ? String(body.sessionType).trim() : slot.sessionType
      };

      const course = db.courses.find((c) => c.id === updated.courseId);
      if (!course) return { badRequest: 'Module introuvable.' };

      updated.filiere = body.filiere ? String(body.filiere).trim() : course.filiere;
      updated.professorId = body.professorId
        ? String(body.professorId).trim()
        : course.professorId;

      const conflict = findScheduleConflict(db.schedules, updated, id);
      if (conflict) return { conflict };

      Object.assign(slot, updated);
      return { schedule: slot };
    });

    if (result.notFound) {
      return NextResponse.json({ error: 'Créneau introuvable.' }, { status: 404 });
    }
    if (result.badRequest) {
      return NextResponse.json({ error: result.badRequest }, { status: 400 });
    }
    if (result.conflict) {
      return NextResponse.json({ error: result.conflict }, { status: 409 });
    }

    return NextResponse.json({ schedule: result.schedule });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la mise à jour.' }, { status: 400 });
  }
}

export async function DELETE(_request, { params }) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['admin']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  const { id } = await params;
  const result = await mutateDb((db) => {
    const idx = db.schedules.findIndex((s) => s.id === id);
    if (idx === -1) return { notFound: true };
    db.schedules.splice(idx, 1);
    return { deletedId: id };
  });

  if (result.notFound) {
    return NextResponse.json({ error: 'Créneau introuvable.' }, { status: 404 });
  }

  return NextResponse.json(result);
}
