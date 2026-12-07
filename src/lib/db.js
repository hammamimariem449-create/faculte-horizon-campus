import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createInitialSeed } from './seed.js';

function getDbFilePath() {
  if (process.env.CAMPUS_DB_PATH) {
    return path.resolve(process.env.CAMPUS_DB_PATH);
  }
  return path.join(process.cwd(), 'data', 'campus-db.json');
}

let writeQueue = Promise.resolve();

async function ensureDbExists(filePath) {
  try {
    await fs.access(filePath);
  } catch {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const seed = createInitialSeed();
    await fs.writeFile(filePath, JSON.stringify(seed, null, 2), 'utf8');
  }
}

/**
 * Read the entire JSON database, initializing with seed data on first access.
 * @returns {Promise<object>}
 */
export async function readDb() {
  const filePath = getDbFilePath();
  await ensureDbExists(filePath);
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw);
}

/**
 * Perform an atomic, serialized read-modify-write mutation on the JSON database.
 * @param {(db: object) => any} mutator
 * @returns {Promise<any>}
 */
export function mutateDb(mutator) {
  const task = writeQueue.then(async () => {
    const filePath = getDbFilePath();
    await ensureDbExists(filePath);
    const raw = await fs.readFile(filePath, 'utf8');
    const db = JSON.parse(raw);
    const result = await mutator(db);
    const tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf8');
    await fs.rename(tmpPath, filePath);
    return result;
  });

  writeQueue = task.catch(() => {});
  return task;
}

/**
 * Generate a short readable ID with prefix.
 * @param {string} prefix
 */
export function createId(prefix) {
  return `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
}

/**
 * Check if two HH:MM time intervals overlap.
 * @param {string} startA
 * @param {string} endA
 * @param {string} startB
 * @param {string} endB
 */
export function timesOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

/**
 * Validate whether a new or updated schedule slot conflicts with an existing one
 * (same day + overlapping hours for the same room, professor, or filière).
 * @param {Array} schedules
 * @param {object} candidate
 * @param {string | null} ignoreId
 * @returns {string | null} Error message in French, or null if valid.
 */
export function findScheduleConflict(schedules, candidate, ignoreId = null) {
  if (!candidate.startTime || !candidate.endTime || candidate.startTime >= candidate.endTime) {
    return 'L’heure de fin doit être strictement postérieure à l’heure de début.';
  }

  for (const item of schedules) {
    if (ignoreId && item.id === ignoreId) continue;
    if (item.day !== candidate.day) continue;
    if (!timesOverlap(item.startTime, item.endTime, candidate.startTime, candidate.endTime)) {
      continue;
    }

    if (
      item.room &&
      candidate.room &&
      item.room.trim().toLowerCase() === candidate.room.trim().toLowerCase()
    ) {
      return `Conflit de salle : ${candidate.room} est déjà occupée le ${candidate.day} (${item.startTime}–${item.endTime}).`;
    }

    if (item.professorId === candidate.professorId) {
      return `Conflit enseignant : ce professeur a déjà une séance le ${candidate.day} (${item.startTime}–${item.endTime}).`;
    }

    if (item.filiere === candidate.filiere) {
      return `Conflit d’emploi du temps : la filière ${candidate.filiere} a déjà cours le ${candidate.day} (${item.startTime}–${item.endTime}).`;
    }
  }

  return null;
}
