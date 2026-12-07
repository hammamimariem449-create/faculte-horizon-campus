import { sanitizeUser } from './crypto.js';
import { DAYS_ORDER, FILIERES } from './seed.js';

/**
 * Build a role-scoped workspace payload from the database for the current user.
 * @param {object} db
 * @param {object} user - sanitized user
 */
export function buildWorkspaceData(db, user) {
  const safeUsers = db.users.map(sanitizeUser);
  const userById = new Map(safeUsers.map((u) => [u.id, u]));
  const courseById = new Map(db.courses.map((c) => [c.id, c]));

  const enrichCourse = (course) => {
    const prof = userById.get(course.professorId);
    const lessonCount = db.lessons.filter(
      (l) => l.courseId === course.id && (user.role !== 'student' || l.published)
    ).length;
    return {
      ...course,
      professorName: prof ? prof.name : 'Non assigné',
      lessonCount
    };
  };

  const enrichSchedule = (slot) => {
    const course = courseById.get(slot.courseId);
    const prof = userById.get(slot.professorId || course?.professorId);
    return {
      ...slot,
      courseCode: course?.code || 'MOD',
      courseTitle: course?.title || 'Module',
      courseColor: course?.color || '#2563eb',
      professorName: prof?.name || 'Enseignant'
    };
  };

  const enrichLesson = (lesson) => {
    const course = courseById.get(lesson.courseId);
    const prof = userById.get(lesson.professorId);
    const progress =
      user.role === 'student'
        ? db.lessonProgress.find(
            (p) => p.studentId === user.id && p.lessonId === lesson.id
          )
        : null;

    return {
      ...lesson,
      courseCode: course?.code || 'MOD',
      courseTitle: course?.title || 'Module',
      courseFiliere: course?.filiere || '',
      courseColor: course?.color || '#2563eb',
      professorName: prof?.name || 'Professeur',
      completed: Boolean(progress?.completed),
      completedAt: progress?.completedAt || null,
      studentNote: progress?.note || ''
    };
  };

  const sortSchedules = (list) =>
    [...list].sort((a, b) => {
      const dayDiff = DAYS_ORDER.indexOf(a.day) - DAYS_ORDER.indexOf(b.day);
      if (dayDiff !== 0) return dayDiff;
      return a.startTime.localeCompare(b.startTime);
    });

  const sortAnnouncements = (list) =>
    [...list].sort((a, b) => {
      if (Boolean(b.pinned) !== Boolean(a.pinned)) {
        return Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  if (user.role === 'student') {
    const myCourses = db.courses
      .filter((c) => !user.filiere || c.filiere === user.filiere)
      .map(enrichCourse);
    const myCourseIds = new Set(myCourses.map((c) => c.id));

    const mySchedules = sortSchedules(
      db.schedules
        .filter((s) => !user.filiere || s.filiere === user.filiere)
        .map(enrichSchedule)
    );

    const myLessons = db.lessons
      .filter((l) => l.published && myCourseIds.has(l.courseId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(enrichLesson);

    const myAnnouncements = sortAnnouncements(
      db.announcements.filter(
        (a) => a.targetAudience === 'all' || a.targetAudience === 'students'
      )
    );

    const completedCount = myLessons.filter((l) => l.completed).length;

    return {
      user,
      filieres: FILIERES,
      daysOrder: DAYS_ORDER,
      courses: myCourses,
      schedules: mySchedules,
      lessons: myLessons,
      announcements: myAnnouncements,
      stats: {
        totalCourses: myCourses.length,
        weeklySessions: mySchedules.length,
        totalLessons: myLessons.length,
        completedLessons: completedCount,
        announcementsCount: myAnnouncements.length
      }
    };
  }

  if (user.role === 'professor') {
    const myCourses = db.courses
      .filter((c) => c.professorId === user.id)
      .map(enrichCourse);
    const myCourseIds = new Set(myCourses.map((c) => c.id));
    const myFilieres = new Set(myCourses.map((c) => c.filiere));

    const mySchedules = sortSchedules(
      db.schedules
        .filter((s) => s.professorId === user.id || myCourseIds.has(s.courseId))
        .map(enrichSchedule)
    );

    const myLessons = db.lessons
      .filter((l) => l.professorId === user.id || myCourseIds.has(l.courseId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(enrichLesson);

    const myStudents = safeUsers.filter(
      (u) => u.role === 'student' && (!u.filiere || myFilieres.has(u.filiere))
    );

    const announcements = sortAnnouncements(
      db.announcements.filter(
        (a) => a.targetAudience === 'all' || a.targetAudience === 'professors'
      )
    );

    return {
      user,
      filieres: FILIERES,
      daysOrder: DAYS_ORDER,
      courses: myCourses,
      schedules: mySchedules,
      lessons: myLessons,
      students: myStudents,
      announcements,
      stats: {
        totalCourses: myCourses.length,
        weeklySessions: mySchedules.length,
        publishedLessons: myLessons.filter((l) => l.published).length,
        draftLessons: myLessons.filter((l) => !l.published).length,
        studentsCount: myStudents.length
      }
    };
  }

  // Admin role sees full campus state
  const courses = db.courses.map(enrichCourse);
  const schedules = sortSchedules(db.schedules.map(enrichSchedule));
  const lessons = [...db.lessons]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(enrichLesson);
  const announcements = sortAnnouncements(db.announcements);

  return {
    user,
    filieres: FILIERES,
    daysOrder: DAYS_ORDER,
    users: safeUsers,
    professors: safeUsers.filter((u) => u.role === 'professor'),
    courses,
    schedules,
    lessons,
    announcements,
    stats: {
      totalUsers: safeUsers.length,
      studentsCount: safeUsers.filter((u) => u.role === 'student').length,
      professorsCount: safeUsers.filter((u) => u.role === 'professor').length,
      adminsCount: safeUsers.filter((u) => u.role === 'admin').length,
      coursesCount: courses.length,
      schedulesCount: schedules.length,
      lessonsCount: lessons.length,
      announcementsCount: announcements.length
    }
  };
}
