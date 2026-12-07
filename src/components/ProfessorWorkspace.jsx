'use client';

import { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Edit3,
  LayoutDashboard,
  Megaphone,
  Plus,
  Trash2,
  Users,
  X
} from 'lucide-react';
import PortalShell from './PortalShell';
import TimetableView from './TimetableView';

const EMPTY_LESSON_FORM = {
  id: null,
  courseId: '',
  chapter: 'Chapitre 1',
  title: '',
  summary: '',
  content: '',
  durationMinutes: 45,
  resourceLabel: '',
  resourceUrl: '',
  published: true
};

export default function ProfessorWorkspace({ initialData }) {
  const [data, setData] = useState(initialData);
  const [activeTab, setActiveTab] = useState('overview');
  const [courseFilter, setCourseFilter] = useState('all');
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [lessonForm, setLessonForm] = useState(EMPTY_LESSON_FORM);
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    category: 'Vie Campus',
    eventDate: '',
    summary: '',
    content: '',
    targetAudience: 'students'
  });
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  async function refreshWorkspace() {
    const res = await fetch('/api/workspace', { cache: 'no-store' });
    if (res.ok) {
      setData(await res.json());
    }
  }

  function openNewLesson() {
    setFeedback({ type: '', text: '' });
    setLessonForm({
      ...EMPTY_LESSON_FORM,
      courseId: data.courses[0]?.id || ''
    });
    setLessonModalOpen(true);
  }

  function openEditLesson(lesson) {
    setFeedback({ type: '', text: '' });
    setLessonForm({
      id: lesson.id,
      courseId: lesson.courseId,
      chapter: lesson.chapter,
      title: lesson.title,
      summary: lesson.summary,
      content: lesson.content,
      durationMinutes: lesson.durationMinutes,
      resourceLabel: lesson.resourceLabel || '',
      resourceUrl: lesson.resourceUrl || '',
      published: Boolean(lesson.published)
    });
    setLessonModalOpen(true);
  }

  async function handleSaveLesson(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const isEdit = Boolean(lessonForm.id);
      const url = isEdit ? `/api/lessons/${lessonForm.id}` : '/api/lessons';
      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lessonForm)
      });
      const payload = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: payload.error || 'Erreur lors de la sauvegarde.' });
        return;
      }
      await refreshWorkspace();
      setLessonModalOpen(false);
      setFeedback({
        type: 'success',
        text: isEdit ? 'Leçon mise à jour avec succès.' : 'Nouvelle leçon publiée.'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(lesson) {
    const res = await fetch(`/api/lessons/${lesson.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: !lesson.published })
    });
    if (res.ok) {
      await refreshWorkspace();
    }
  }

  async function handleDeleteLesson(id) {
    const res = await fetch(`/api/lessons/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshWorkspace();
      setFeedback({ type: 'success', text: 'Leçon supprimée.' });
    }
  }

  async function handlePublishNotice(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...noticeForm,
          tag: 'Avis Enseignant',
          sponsorOrSource: data.user.name,
          ctaLabel: 'Message du professeur'
        })
      });
      const payload = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: payload.error || 'Erreur de publication.' });
        return;
      }
      await refreshWorkspace();
      setNoticeModalOpen(false);
      setNoticeForm({
        title: '',
        category: 'Vie Campus',
        eventDate: '',
        summary: '',
        content: '',
        targetAudience: 'students'
      });
      setFeedback({ type: 'success', text: 'Annonce publiée pour les étudiants.' });
    } finally {
      setSaving(false);
    }
  }

  const navItems = [
    { id: 'overview', label: 'Tableau de bord', icon: LayoutDashboard },
    {
      id: 'timetable',
      label: 'Mon Emploi du temps',
      icon: CalendarDays,
      badge: data.schedules.length
    },
    {
      id: 'lessons',
      label: 'Gestion des Leçons',
      icon: BookOpen,
      badge: data.lessons.length
    },
    {
      id: 'students',
      label: 'Modules & Étudiants',
      icon: Users,
      badge: data.students.length
    },
    {
      id: 'announcements',
      label: 'Annonces Faculté',
      icon: Megaphone,
      badge: data.announcements.length
    }
  ];

  const filteredLessons =
    courseFilter === 'all'
      ? data.lessons
      : data.lessons.filter((l) => l.courseId === courseFilter);

  return (
    <PortalShell
      user={data.user}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      title="Espace Professeur"
      subtitle={`${data.user.department} · ${data.stats.totalCourses} modules attribués`}
    >
      {feedback.text && !lessonModalOpen && !noticeModalOpen && (
        <div className={feedback.type === 'error' ? 'alert-error' : 'alert-success'}>
          {feedback.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {activeTab === 'overview' && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div>
                <div className="kpi-label">Modules enseignés</div>
                <div className="kpi-value">{data.stats.totalCourses}</div>
                <div className="kpi-sub">Semestre en cours</div>
              </div>
              <div className="kpi-icon" style={{ background: '#f0fdfa', color: '#0d9488' }}>
                <BookOpen size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Séances / semaine</div>
                <div className="kpi-value">{data.stats.weeklySessions}</div>
                <div className="kpi-sub">CM, TD &amp; TP</div>
              </div>
              <div className="kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                <CalendarDays size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Leçons publiées</div>
                <div className="kpi-value">{data.stats.publishedLessons}</div>
                <div className="kpi-sub">{data.stats.draftLessons} brouillon(s)</div>
              </div>
              <div className="kpi-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
                <CheckCircle2 size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Étudiants suivis</div>
                <div className="kpi-value">{data.stats.studentsCount}</div>
                <div className="kpi-sub">Dans vos filières</div>
              </div>
              <div className="kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
                <Users size={20} />
              </div>
            </div>
          </div>

          <div className="two-col">
            <div className="panel">
              <div className="panel-header">
                <h2>Mes modules &amp; leçons récentes</h2>
                <button type="button" className="btn btn-teal btn-sm" onClick={openNewLesson}>
                  <Plus size={15} /> Nouvelle leçon
                </button>
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                {data.lessons.slice(0, 4).map((lesson) => (
                  <div
                    key={lesson.id}
                    className="slot-card"
                    style={{ borderLeftColor: lesson.courseColor, marginBottom: 0 }}
                  >
                    <div className="slot-top">
                      <span className="font-mono" style={{ fontSize: '0.78rem', color: '#2563eb' }}>
                        {lesson.courseCode} · {lesson.chapter}
                      </span>
                      <span className={`badge ${lesson.published ? 'badge-tp' : 'badge-amber'}`}>
                        {lesson.published ? 'Publiée' : 'Brouillon'}
                      </span>
                    </div>
                    <div className="slot-title">{lesson.title}</div>
                    <div className="slot-meta">
                      <span>{lesson.courseFiliere}</span>
                      <span>{lesson.durationMinutes} min</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel">
              <div className="panel-header">
                <h2>Prochaines séances de cours</h2>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveTab('timetable')}
                >
                  Planning complet
                </button>
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                {data.schedules.slice(0, 4).map((slot) => (
                  <div
                    key={slot.id}
                    className="slot-card"
                    style={{ borderLeftColor: slot.courseColor, marginBottom: 0 }}
                  >
                    <div className="slot-top">
                      <span className="slot-time">
                        {slot.day} · {slot.startTime} – {slot.endTime}
                      </span>
                      <span className="badge badge-cm">{slot.sessionType}</span>
                    </div>
                    <div className="slot-title">{slot.courseTitle}</div>
                    <div className="slot-meta">
                      <span>{slot.room}</span>
                      <span className="badge badge-slate">{slot.filiere}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'timetable' && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Mon emploi du temps d’enseignement</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                Séances attribuées par la direction académique.
              </p>
            </div>
          </div>
          <TimetableView
            schedules={data.schedules}
            daysOrder={data.daysOrder}
            showFiliere
            emptyMessage="Aucune séance planifiée pour vos modules."
          />
        </div>
      )}

      {activeTab === 'lessons' && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Gestion des leçons &amp; chapitres</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                Publiez du contenu pédagogique accessible immédiatement aux étudiants de vos modules.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <select
                className="select"
                style={{ width: 220 }}
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
              >
                <option value="all">Tous mes modules</option>
                {data.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.title}
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-teal" onClick={openNewLesson}>
                <Plus size={16} /> Publier une leçon
              </button>
            </div>
          </div>

          {filteredLessons.length === 0 ? (
            <div className="empty-state">Aucune leçon publiée dans ce module pour l’instant.</div>
          ) : (
            <div className="cards-grid">
              {filteredLessons.map((lesson) => (
                <article key={lesson.id} className="lesson-card">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                      <span className="badge badge-cm font-mono">
                        {lesson.courseCode} · {lesson.chapter}
                      </span>
                      <span className={`badge ${lesson.published ? 'badge-tp' : 'badge-amber'}`}>
                        {lesson.published ? 'Publiée' : 'Brouillon'}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.03rem', marginBottom: 6 }}>{lesson.title}</h3>
                    <p style={{ margin: '0 0 8px', fontSize: '0.86rem', color: '#475569' }}>
                      {lesson.summary}
                    </p>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      {lesson.courseFiliere} · {lesson.durationMinutes} min
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openEditLesson(lesson)}
                    >
                      <Edit3 size={14} /> Modifier
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleTogglePublish(lesson)}
                    >
                      {lesson.published ? 'Passer en brouillon' : 'Publier'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-sm"
                      onClick={() => handleDeleteLesson(lesson.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'students' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="panel">
            <div className="panel-header">
              <h2>Mes modules attribués</h2>
            </div>
            <div className="cards-grid">
              {data.courses.map((course) => (
                <div key={course.id} className="slot-card" style={{ borderLeftColor: course.color, marginBottom: 0 }}>
                  <div className="slot-top">
                    <span className="font-mono badge badge-cm">{course.code}</span>
                    <span className="badge badge-slate">{course.filiere}</span>
                  </div>
                  <div className="slot-title">{course.title}</div>
                  <p style={{ margin: '6px 0', fontSize: '0.84rem', color: '#475569' }}>
                    {course.description}
                  </p>
                  <div className="slot-meta">
                    <span>{course.semester}</span>
                    <span>{course.credits} crédits ECTS</span>
                    <span>{course.lessonCount} leçon(s)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h2>Liste des étudiants de vos filières ({data.students.length})</h2>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Matricule</th>
                    <th>Nom complet</th>
                    <th>E-mail</th>
                    <th>Filière</th>
                  </tr>
                </thead>
                <tbody>
                  {data.students.map((st) => (
                    <tr key={st.id}>
                      <td className="font-mono">{st.matricule}</td>
                      <td><strong>{st.name}</strong></td>
                      <td>{st.email}</td>
                      <td><span className="badge badge-cm">{st.filiere}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'announcements' && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Annonces de la faculté &amp; avis de cours</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                Consultez les communications de la direction ou publiez une note pour vos étudiants.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setFeedback({ type: '', text: '' });
                setNoticeModalOpen(true);
              }}
            >
              <Plus size={16} /> Publier un avis étudiant
            </button>
          </div>

          <div className="cards-grid">
            {data.announcements.map((ad) => (
              <article key={ad.id} className={`ad-card ${ad.pinned ? 'pinned' : ''}`}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                    <span className="badge badge-cm">{ad.category}</span>
                    <span className="badge badge-slate">{ad.tag}</span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>{ad.title}</h3>
                  <p style={{ margin: '0 0 10px', fontSize: '0.87rem', color: '#475569' }}>
                    {ad.summary}
                  </p>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    {ad.sponsorOrSource} {ad.eventDate ? `· ${ad.eventDate}` : ''}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {lessonModalOpen && (
        <div className="modal-backdrop" onClick={() => setLessonModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2>{lessonForm.id ? 'Modifier la leçon' : 'Nouvelle leçon de cours'}</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setLessonModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            {feedback.type === 'error' && (
              <div className="alert-error">
                <AlertCircle size={17} />
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveLesson}>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="les-course">Module</label>
                  <select
                    id="les-course"
                    className="select"
                    value={lessonForm.courseId}
                    onChange={(e) => setLessonForm({ ...lessonForm, courseId: e.target.value })}
                    required
                  >
                    {data.courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="les-chapter">Chapitre</label>
                  <input
                    id="les-chapter"
                    className="input"
                    value={lessonForm.chapter}
                    onChange={(e) => setLessonForm({ ...lessonForm, chapter: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="les-title">Titre de la leçon</label>
                  <input
                    id="les-title"
                    className="input"
                    value={lessonForm.title}
                    onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="les-duration">Durée estimée (minutes)</label>
                  <input
                    id="les-duration"
                    type="number"
                    min="5"
                    max="240"
                    className="input"
                    value={lessonForm.durationMinutes}
                    onChange={(e) =>
                      setLessonForm({ ...lessonForm, durationMinutes: Number(e.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="les-summary">Résumé court</label>
                <input
                  id="les-summary"
                  className="input"
                  value={lessonForm.summary}
                  onChange={(e) => setLessonForm({ ...lessonForm, summary: e.target.value })}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="les-content">Contenu complet de la leçon</label>
                <textarea
                  id="les-content"
                  className="textarea"
                  style={{ minHeight: 150 }}
                  value={lessonForm.content}
                  onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="les-res-label">Nom de la ressource (optionnel)</label>
                  <input
                    id="les-res-label"
                    className="input"
                    placeholder="Ex: Support PDF Chapitre 3"
                    value={lessonForm.resourceLabel}
                    onChange={(e) =>
                      setLessonForm({ ...lessonForm, resourceLabel: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="les-res-url">Lien ressource (optionnel)</label>
                  <input
                    id="les-res-url"
                    className="input"
                    placeholder="https://..."
                    value={lessonForm.resourceUrl}
                    onChange={(e) => setLessonForm({ ...lessonForm, resourceUrl: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={lessonForm.published}
                    onChange={(e) => setLessonForm({ ...lessonForm, published: e.target.checked })}
                  />
                  Publier immédiatement aux étudiants
                </label>

                <button type="submit" className="btn btn-teal" disabled={saving}>
                  {saving ? 'Enregistrement…' : 'Enregistrer la leçon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {noticeModalOpen && (
        <div className="modal-backdrop" onClick={() => setNoticeModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2>Publier un avis aux étudiants</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setNoticeModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handlePublishNotice}>
              <div className="field">
                <label htmlFor="prof-ann-title">Titre de l’annonce</label>
                <input
                  id="prof-ann-title"
                  className="input"
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="prof-ann-cat">Catégorie</label>
                  <select
                    id="prof-ann-cat"
                    className="select"
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                  >
                    <option value="Vie Campus">Vie Campus</option>
                    <option value="Examens">Examens</option>
                    <option value="Événement">Événement</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="prof-ann-date">Date / Échéance</label>
                  <input
                    id="prof-ann-date"
                    className="input"
                    placeholder="Ex: Vendredi 14h00"
                    value={noticeForm.eventDate}
                    onChange={(e) => setNoticeForm({ ...noticeForm, eventDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="prof-ann-summary">Résumé</label>
                <input
                  id="prof-ann-summary"
                  className="input"
                  value={noticeForm.summary}
                  onChange={(e) => setNoticeForm({ ...noticeForm, summary: e.target.value })}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="prof-ann-content">Détails complets</label>
                <textarea
                  id="prof-ann-content"
                  className="textarea"
                  value={noticeForm.content}
                  onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Publication…' : 'Publier l’avis'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
