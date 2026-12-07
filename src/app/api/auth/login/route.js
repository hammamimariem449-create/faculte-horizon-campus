import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';
import { sanitizeUser, signSessionToken, verifyPassword } from '@/lib/crypto';
import { ROLE_HOME, SESSION_COOKIE_NAME } from '@/lib/session';

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Veuillez renseigner votre adresse e-mail et votre mot de passe.' },
        { status: 400 }
      );
    }

    const db = await readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: 'Identifiants invalides. Vérifiez votre e-mail ou mot de passe.' },
        { status: 401 }
      );
    }

    if (!user.active) {
      return NextResponse.json(
        { error: 'Ce compte est suspendu. Contactez l’administration de la faculté.' },
        { status: 403 }
      );
    }

    const token = signSessionToken(user);
    const redirectTo = ROLE_HOME[user.role] || '/';

    const response = NextResponse.json({
      user: sanitizeUser(user),
      redirectTo
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Erreur lors de la connexion au serveur.' },
      { status: 500 }
    );
  }
}
