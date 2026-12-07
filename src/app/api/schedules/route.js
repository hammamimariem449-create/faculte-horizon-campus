import { NextResponse } from 'next/server';
import { createId, findScheduleConflict, mutateDb, readDb } from '@/lib/db';
import { requireApiUser } from '@/lib/session';

export async function GET() {
  const { user, errorStatus, errorMessage } = await requireApiUser();
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }
  const db = await readDb();
  return NextResponse.json({ schedules: db.schedules });
}

export async function POST(request) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['admin']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  try {
    const body = await request.json();
    const courseId = String(body?.courseId || '').trim();
    const day = String(body?.day || '').trim();
    const startTime = String(body?.startTime || '').trim();
    const endTime = String(body?.endTime || '').trim();
    const room = String(body?.room || '').trim();
    const sessionType = String(body?.sessionType || 'CM').trim();

    if (!courseId || !day || !startTime || !endTime || !room) {
      return NextResponse.json(
        { error: 'Module, jour, horaires et salle sont obligatoires.' },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      const course = db.courses.find((c) => c.id === courseId);
      if (!course) {
        return { badRequest: 'Module introuvable.' };
      }

      const candidate = {
        id: createId('sch'),
        courseId: course.id,
        filiere: String(body?.filiere || course.filiere).trim(),
        professorId: String(body?.professorId || course.professorId).trim(),
        day,
        startTime,
        endTime,
        room,
        sessionType: ['CM', 'TD', 'TP'].includes(sessionType) ? sessionType : 'CM'
      };

      const conflict = findScheduleConflict(db.schedules, candidate);
      if (conflict) {
        return { conflict };
      }

      db.schedules.push(candidate);
      return { schedule: candidate };
    });

    if (result.badRequest) {
      return NextResponse.json({ error: result.badRequest }, { status: 400 });
    }
    if (result.conflict) {
      return NextResponse.json({ error: result.conflict }, { status: 409 });
    }

    return NextResponse.json({ schedule: result.schedule }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Données de séance invalides.' }, { status: 400 });
  }
}
