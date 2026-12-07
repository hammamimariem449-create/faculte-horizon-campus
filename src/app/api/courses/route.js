import { NextResponse } from 'next/server';
import { createId, mutateDb, readDb } from '@/lib/db';
import { requireApiUser } from '@/lib/session';

export async function GET() {
  const { user, errorStatus, errorMessage } = await requireApiUser();
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }
  const db = await readDb();
  return NextResponse.json({ courses: db.courses });
}

export async function POST(request) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['admin']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  try {
    const body = await request.json();
    const code = String(body?.code || '').trim().toUpperCase();
    const title = String(body?.title || '').trim();
    const filiere = String(body?.filiere || 'L3 Informatique').trim();
    const semester = String(body?.semester || 'Semestre 5').trim();
    const professorId = String(body?.professorId || '').trim();
    const credits = Number(body?.credits || 4);
    const color = String(body?.color || '#2563eb').trim();
    const description = String(body?.description || '').trim();

    if (!code || !title || !professorId) {
      return NextResponse.json(
        { error: 'Code, intitulé et professeur responsable sont obligatoires.' },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      if (db.courses.some((c) => c.code.toLowerCase() === code.toLowerCase())) {
        return { conflict: 'Un module porte déjà ce code.' };
      }
      const profExists = db.users.some((u) => u.id === professorId && u.role === 'professor');
      if (!profExists) {
        return { badRequest: 'Professeur sélectionné introuvable.' };
      }

      const course = {
        id: createId('crs'),
        code,
        title,
        filiere,
        semester,
        professorId,
        credits: Number.isFinite(credits) ? credits : 4,
        color,
        description
      };
      db.courses.push(course);
      return { course };
    });

    if (result.conflict) {
      return NextResponse.json({ error: result.conflict }, { status: 409 });
    }
    if (result.badRequest) {
      return NextResponse.json({ error: result.badRequest }, { status: 400 });
    }

    return NextResponse.json({ course: result.course }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Données de module invalides.' }, { status: 400 });
  }
}
