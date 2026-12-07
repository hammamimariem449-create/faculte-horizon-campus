import { NextResponse } from 'next/server';
import { createId, mutateDb, readDb } from '@/lib/db';
import { hashPassword, sanitizeUser } from '@/lib/crypto';
import { requireApiUser } from '@/lib/session';

const VALID_ROLES = ['student', 'professor', 'admin'];
const AVATAR_PALETTE = ['#2563eb', '#0d9488', '#4f46e5', '#0284c7', '#7c3aed', '#1e3a8a'];

export async function GET() {
  const { user, errorStatus, errorMessage } = await requireApiUser(['admin']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }
  const db = await readDb();
  return NextResponse.json({ users: db.users.map(sanitizeUser) });
}

export async function POST(request) {
  const { user, errorStatus, errorMessage } = await requireApiUser(['admin']);
  if (!user) {
    return NextResponse.json({ error: errorMessage }, { status: errorStatus });
  }

  try {
    const body = await request.json();
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');
    const role = String(body?.role || '');
    const department = String(body?.department || 'Faculté des Sciences & Technologies').trim();
    const filiere = role === 'student' ? String(body?.filiere || 'L3 Informatique').trim() : null;
    const matricule =
      String(body?.matricule || '').trim() ||
      `${role === 'student' ? 'ETU' : role === 'professor' ? 'PRF' : 'ADM'}-${Math.floor(
        1000 + Math.random() * 8999
      )}`;

    if (!name || !email || !password || !VALID_ROLES.includes(role)) {
      return NextResponse.json(
        { error: 'Nom, e-mail, mot de passe et rôle valide sont obligatoires.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Le mot de passe doit contenir au moins 6 caractères.' },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { conflict: 'Un compte existe déjà avec cette adresse e-mail.' };
      }

      const newUser = {
        id: createId('usr'),
        name,
        email,
        passwordHash: hashPassword(password),
        role,
        matricule,
        department,
        filiere,
        avatarColor: AVATAR_PALETTE[db.users.length % AVATAR_PALETTE.length],
        active: true,
        createdAt: new Date().toISOString()
      };
      db.users.push(newUser);
      return { created: sanitizeUser(newUser) };
    });

    if (result.conflict) {
      return NextResponse.json({ error: result.conflict }, { status: 409 });
    }

    return NextResponse.json({ user: result.created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }
}
