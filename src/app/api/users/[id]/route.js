import { NextResponse } from 'next/server';
import { mutateDb } from '@/lib/db';
import { hashPassword, sanitizeUser } from '@/lib/crypto';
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
      const target = db.users.find((u) => u.id === id);
      if (!target) return { notFound: true };

      if (body.email !== undefined) {
        const nextEmail = String(body.email).trim().toLowerCase();
        if (db.users.some((u) => u.id !== id && u.email.toLowerCase() === nextEmail)) {
          return { conflict: 'Cette adresse e-mail est déjà utilisée.' };
        }
        target.email = nextEmail;
      }

      if (body.name !== undefined) target.name = String(body.name).trim();
      if (body.department !== undefined) target.department = String(body.department).trim();
      if (body.matricule !== undefined) target.matricule = String(body.matricule).trim();
      if (body.role !== undefined && ['student', 'professor', 'admin'].includes(body.role)) {
        target.role = body.role;
      }
      if (body.filiere !== undefined) {
        target.filiere = target.role === 'student' ? String(body.filiere || '').trim() : null;
      }
      if (typeof body.active === 'boolean') {
        if (target.id === user.id && !body.active) {
          return { badRequest: 'Vous ne pouvez pas suspendre votre propre compte.' };
        }
        target.active = body.active;
      }
      if (body.password && String(body.password).trim().length >= 6) {
        target.passwordHash = hashPassword(String(body.password).trim());
      }

      return { updated: sanitizeUser(target) };
    });

    if (result.notFound) {
      return NextResponse.json({ error: 'Utilisateur introuvable.' }, { status: 404 });
    }
    if (result.conflict) {
      return NextResponse.json({ error: result.conflict }, { status: 409 });
    }
    if (result.badRequest) {
      return NextResponse.json({ error: result.badRequest }, { status: 400 });
    }

    return NextResponse.json({ user: result.updated });
  } catch {
    return NextResponse.json({ error: 'Impossible de modifier l’utilisateur.' }, { status: 400 });
  }
}

export async function DELETE(_request, { params }) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['admin']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  const { id } = await params;
  if (id === user.id) {
    return NextResponse.json(
      { error: 'Vous ne pouvez pas supprimer votre propre compte administrateur.' },
      { status: 400 }
    );
  }

  const result = await mutateDb((db) => {
    const index = db.users.findIndex((u) => u.id === id);
    if (index === -1) return { notFound: true };
    const [removed] = db.users.splice(index, 1);
    db.lessonProgress = db.lessonProgress.filter((p) => p.studentId !== id);
    return { deletedId: removed.id };
  });

  if (result.notFound) {
    return NextResponse.json({ error: 'Utilisateur introuvable.' }, { status: 404 });
  }

  return NextResponse.json(result);
}
