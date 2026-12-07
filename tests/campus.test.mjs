import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
  sanitizeUser
} from '../src/lib/crypto.js';
import {
  readDb,
  mutateDb,
  createId,
  findScheduleConflict
} from '../src/lib/db.js';
import { buildWorkspaceData } from '../src/lib/workspace.js';

test('Password hashing and verification with Node scrypt', () => {
  const hash = hashPassword('SecretCampus2026!');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPassword('SecretCampus2026!', hash), true);
  assert.equal(verifyPassword('WrongPassword', hash), false);
});

test('Session token signing, verification, and tamper detection', () => {
  const token = signSessionToken({
    id: 'usr-stu-1',
    role: 'student',
    email: 'sara@horizon-fac.edu'
  });
  const decoded = verifySessionToken(token);
  assert.equal(decoded.sub, 'usr-stu-1');
  assert.equal(decoded.role, 'student');

  const tampered = token.slice(0, -3) + 'xyz';
  assert.equal(verifySessionToken(tampered), null);
});

test('Database seeding, isolated mutation, schedule conflicts, and role scoping', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'horizon-test-'));
  const dbPath = path.join(tmpDir, 'campus-db.json');
  process.env.CAMPUS_DB_PATH = dbPath;

  try {
    const db = await readDb();
    assert.ok(db.users.length >= 6);
    assert.ok(db.courses.length >= 5);
    assert.ok(db.schedules.length >= 7);
    assert.ok(db.lessons.length >= 5);
    assert.ok(db.announcements.length >= 4);

    // Conflict detection: same room & overlapping time on Lundi
    const roomConflict = findScheduleConflict(db.schedules, {
      courseId: 'crs-2',
      filiere: 'L3 Informatique',
      professorId: 'usr-prof-2',
      day: 'Lundi',
      startTime: '09:00',
      endTime: '10:00',
      room: 'Amphi Turing',
      sessionType: 'CM'
    });
    assert.ok(roomConflict && roomConflict.includes('Conflit de salle'));

    // Non-conflicting slot
    const noConflict = findScheduleConflict(db.schedules, {
      courseId: 'crs-2',
      filiere: 'L3 Informatique',
      professorId: 'usr-prof-1',
      day: 'Samedi',
      startTime: '09:00',
      endTime: '11:00',
      room: 'Salle D-101',
      sessionType: 'TD'
    });
    assert.equal(noConflict, null);

    // Mutate DB: add a new lesson and verify student workspace sees it
    const newLessonId = createId('les');
    await mutateDb((draft) => {
      draft.lessons.push({
        id: newLessonId,
        courseId: 'crs-1',
        professorId: 'usr-prof-1',
        chapter: 'Chapitre 3',
        title: 'Tests unitaires Node.js',
        summary: 'Utiliser node:test',
        content: 'Contenu de test',
        durationMinutes: 30,
        resourceLabel: '',
        resourceUrl: '',
        published: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    });

    const updatedDb = await readDb();
    const student = sanitizeUser(updatedDb.users.find((u) => u.role === 'student'));
    const studentWs = buildWorkspaceData(updatedDb, student);
    assert.ok(studentWs.lessons.some((l) => l.id === newLessonId));
    assert.equal(studentWs.users, undefined);

    const admin = sanitizeUser(updatedDb.users.find((u) => u.role === 'admin'));
    const adminWs = buildWorkspaceData(updatedDb, admin);
    assert.ok(Array.isArray(adminWs.users));
    assert.ok(adminWs.users.every((u) => u.passwordHash === undefined));
  } finally {
    delete process.env.CAMPUS_DB_PATH;
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});
