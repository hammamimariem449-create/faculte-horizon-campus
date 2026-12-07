'use client';

import { useState } from 'react';
import {
  BookCheck,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  Pin,
  Search,
  Sparkles,
  X
} from 'lucide-react';
import PortalShell from './PortalShell';
import TimetableView from './TimetableView';

export default function StudentWorkspace({ initialData }) {
  const [data, setData] = useState(initialData);
  const [activeTab, setActiveTab] = useState('overview');
  const [courseFilter, setCourseFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [adCategory, setAdCategory] = useState('all');
  const [dayFilter, setDayFilter] = useState('all');
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [selectedAd, setSelectedAd] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingProgress, setSavingProgress] = useState(false);

  async function refreshWorkspace() {
    const res = await fetch('/api/workspace', { cache: 'no-store' });
    if (res.ok) {
      const next = await res.json();
      setData(next);
      if (selectedLesson) {
        const updated = next.lessons.find((l) => l.id === selectedLesson.id);
        if (updated) setSelectedLesson(updated);
      }
    }
  }

  function openLesson(lesson) {
    setSelectedLesson(lesson);
    setNoteDraft(lesson.studentNote || '');
  }

  async function saveLessonProgress(lessonId, completed, note) {
    setSavingProgress(true);
    try {
      const res = await fetch('/api/lessons/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, completed, note })
      });
      if (res.ok) {
        await refreshWorkspace();
      }
    } finally {
      setSavingProgress(false);
    }
  }

  const navItems = [
    { id: 'overview', label: 'Tableau de bord', icon: LayoutDashboard },
    {
      id: 'timetable',
      label: 'Emploi du temps',
      icon: CalendarDays,
      badge: data.schedules.length
    },
    {
      id: 'lessons',
      label: 'Mes Leçons',
      icon: BookOpen,
      badge: `${data.stats.completedLessons}/${data.stats.totalLessons}`
    },
    {
      id: 'ads',
      label: 'Publicités Faculté',
      icon: Megaphone,
      badge: data.announcements.length
    }
  ];

  const filteredSchedules =
    dayFilter === 'all'
      ? data.schedules
      : data.schedules.filter((s) => s.day === dayFilter);

  const filteredLessons = data.lessons.filter((lesson) => {
    const matchCourse = courseFilter === 'all' || lesson.courseId === courseFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      lesson.title.toLowerCase().includes(q) ||
      lesson.courseTitle.toLowerCase().includes(q) ||
      lesson.summary.toLowerCase().includes(q);
    return matchCourse && matchSearch;
  });

  const adCategories = ['all', ...new Set(data.announcements.map((a) => a.category))];
  const filteredAds =
    adCategory === 'all'
      ? data.announcements
      : data.announcements.filter((a) => a.category === adCategory);

  const progressPct = data.stats.totalLessons
    ? Math.round((data.stats.completedLessons / data.stats.totalLessons) * 100)
    : 0;

  return (
    <PortalShell
      user={data.user}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      title="Espace Étudiant"
      subtitle={`${data.user.filiere || 'Tronc Commun'} · ${data.user.department}`}
    >
      {activeTab === 'overview' && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div>
                <div className="kpi-label">Modules inscrits</div>
                <div className="kpi-value">{data.stats.totalCourses}</div>
                <div className="kpi-sub">{data.user.filiere}</div>
              </div>
              <div className="kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                <GraduationCap size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Séances / semaine</div>
                <div className="kpi-value">{data.stats.weeklySessions}</div>
                <div className="kpi-sub">CM, TD &amp; TP planifiés</div>
              </div>
              <div className="kpi-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
                <CalendarDays size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Leçons validées</div>
                <div className="kpi-value">
                  {data.stats.completedLessons}/{data.stats.totalLessons}
                </div>
                <div className="kpi-sub">{progressPct}% de progression</div>
              </div>
              <div className="kpi-icon" style={{ background: '#f0fdfa', color: '#0d9488' }}>
                <BookCheck size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Annonces Faculté</div>
                <div className="kpi-value">{data.stats.announcementsCount}</div>
                <div className="kpi-sub">Événements &amp; bourses</div>
              </div>
              <div className="kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
                <Megaphone size={20} />
              </div>
            </div>
          </div>

          <div className="two-col">
            <div className="panel">
              <div className="panel-header">
                <h2>Prochaines séances de la semaine</h2>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveTab('timetable')}
                >
                  Emploi du temps complet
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
                    <div className="slot-title">
                      <span className="font-mono" style={{ color: '#2563eb', marginRight: 6 }}>
                        {slot.courseCode}
                      </span>
                      {slot.courseTitle}
                    </div>
                    <div className="slot-meta">
                      <span>{slot.room}</span>
                      <span>{slot.professorName}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel">
              <div className="panel-header">
                <h2>Publicités &amp; Infos Faculté</h2>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveTab('ads')}
                >
                  Toutes les annonces
                </button>
              </div>
              <div style={{ display: 'grid', gap: 12 }}>
                {data.announcements.slice(0, 3).map((ad) => (
                  <div
                    key={ad.id}
                    className={`ad-card ${ad.pinned ? 'pinned' : ''}`}
                    style={{ padding: 15 }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                        <span className="badge badge-cm">{ad.category}</span>
                        {ad.pinned && (
                          <span className="badge badge-amber">
                            <Pin size={11} /> Épinglé
                          </span>
                        )}
                      </div>
                      <h4 style={{ fontSize: '0.98rem', marginBottom: 4 }}>{ad.title}</h4>
                      <p style={{ margin: 0, fontSize: '0.84rem', color: '#475569' }}>
                        {ad.summary}
                      </p>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="font-mono" style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {ad.eventDate || ad.sponsorOrSource}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedAd(ad)}
                      >
                        Lire
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="panel" style={{ marginTop: 20 }}>
            <div className="panel-header">
              <h2>Dernières leçons publiées par vos professeurs</h2>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setActiveTab('lessons')}
              >
                Accéder à toutes les leçons
              </button>
            </div>
            <div className="cards-grid">
              {data.lessons.slice(0, 3).map((lesson) => (
                <article
                  key={lesson.id}
                  className={`lesson-card ${lesson.completed ? 'completed' : ''}`}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                      <span className="badge badge-cm font-mono">{lesson.courseCode}</span>
                      {lesson.completed ? (
                        <span className="badge badge-tp">
                          <CheckCircle2 size={12} /> Étudiée
                        </span>
                      ) : (
                        <span className="badge badge-slate">{lesson.chapter}</span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1.02rem', marginBottom: 6 }}>{lesson.title}</h3>
                    <p style={{ margin: 0, fontSize: '0.86rem', color: '#475569' }}>
                      {lesson.summary}
                    </p>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.79rem', color: '#64748b' }}>
                      {lesson.professorName}
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => openLesson(lesson)}
                    >
                      Prendre la leçon
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'timetable' && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Emploi du temps — {data.user.filiere}</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                Consultez vos cours magistraux (CM), travaux dirigés (TD) et travaux pratiques (TP).
              </p>
            </div>
            <div className="filter-bar">
              <button
                type="button"
                className={`chip ${dayFilter === 'all' ? 'active' : ''}`}
                onClick={() => setDayFilter('all')}
              >
                Toute la semaine
              </button>
              {data.daysOrder.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`chip ${dayFilter === d ? 'active' : ''}`}
                  onClick={() => setDayFilter(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <TimetableView
            schedules={filteredSchedules}
            daysOrder={data.daysOrder}
            emptyMessage="Aucune séance prévue pour ce jour."
          />
        </div>
      )}

      {activeTab === 'lessons' && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Mes Leçons &amp; Supports de Cours</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                Ouvrez chaque chapitre, prenez des notes personnelles et suivez votre avancement.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="input-wrap" style={{ width: 230 }}>
                <Search size={15} className="input-icon" />
                <input
                  type="search"
                  className="input with-icon"
                  placeholder="Rechercher une leçon..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="select"
                style={{ width: 220 }}
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
              >
                <option value="all">Tous les modules ({data.courses.length})</option>
                {data.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredLessons.length === 0 ? (
            <div className="empty-state">Aucune leçon ne correspond à votre filtre.</div>
          ) : (
            <div className="cards-grid">
              {filteredLessons.map((lesson) => (
                <article
                  key={lesson.id}
                  className={`lesson-card ${lesson.completed ? 'completed' : ''}`}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                      <span className="badge badge-cm font-mono">
                        {lesson.courseCode} · {lesson.chapter}
                      </span>
                      {lesson.completed ? (
                        <span className="badge badge-tp">
                          <CheckCircle2 size={12} /> Validée
                        </span>
                      ) : (
                        <span className="badge badge-slate">
                          <Clock size={12} /> {lesson.durationMinutes} min
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1.04rem', marginBottom: 6 }}>{lesson.title}</h3>
                    <p style={{ margin: '0 0 10px', fontSize: '0.86rem', color: '#475569' }}>
                      {lesson.summary}
                    </p>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      Module : <strong>{lesson.courseTitle}</strong> · {lesson.professorName}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => openLesson(lesson)}
                    >
                      <BookOpen size={14} />
                      {lesson.completed ? 'Relire la leçon' : 'Prendre la leçon'}
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${lesson.completed ? 'btn-secondary' : 'btn-teal'}`}
                      disabled={savingProgress}
                      onClick={() =>
                        saveLessonProgress(lesson.id, !lesson.completed, lesson.studentNote)
                      }
                    >
                      {lesson.completed ? 'Marquer non lue' : 'Valider'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'ads' && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Publicités &amp; Annonces de la Faculté</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                Actualités du campus, appels à bourses, hackathons, calendrier des examens et vie associative.
              </p>
            </div>
            <div className="filter-bar">
              {adCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${adCategory === cat ? 'active' : ''}`}
                  onClick={() => setAdCategory(cat)}
                >
                  {cat === 'all' ? 'Toutes' : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="cards-grid">
            {filteredAds.map((ad) => (
              <article key={ad.id} className={`ad-card ${ad.pinned ? 'pinned' : ''}`}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
                    <span className="badge badge-cm">{ad.category}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {ad.tag && <span className="badge badge-slate">{ad.tag}</span>}
                      {ad.pinned && (
                        <span className="badge badge-amber">
                          <Pin size={11} /> À la une
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 style={{ fontSize: '1.08rem', marginBottom: 8 }}>{ad.title}</h3>
                  <p style={{ margin: '0 0 12px', fontSize: '0.88rem', color: '#475569' }}>
                    {ad.summary}
                  </p>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    <strong>{ad.sponsorOrSource}</strong>
                    {ad.eventDate ? ` · ${ad.eventDate}` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #e2e8f0' }}>
                  <span className="badge badge-slate">
                    <Sparkles size={11} /> {ad.ctaLabel || 'Détails'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setSelectedAd(ad)}
                  >
                    Voir l’annonce
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {selectedLesson && (
        <div className="modal-backdrop" onClick={() => setSelectedLesson(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <span className="badge badge-cm font-mono">{selectedLesson.courseCode}</span>
                  <span className="badge badge-slate">{selectedLesson.chapter}</span>
                  <span className="badge badge-slate">{selectedLesson.durationMinutes} min</span>
                </div>
                <h2 style={{ fontSize: '1.35rem' }}>{selectedLesson.title}</h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                  {selectedLesson.courseTitle} · Par {selectedLesson.professorName}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedLesson(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="lesson-prose">{selectedLesson.content}</div>

            {selectedLesson.resourceUrl && (
              <div style={{ marginBottom: 16 }}>
                <a
                  href={selectedLesson.resourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ textDecoration: 'none' }}
                >
                  <ExternalLink size={14} />
                  {selectedLesson.resourceLabel || 'Ouvrir la ressource pédagogique'}
                </a>
              </div>
            )}

            <div className="field">
              <label htmlFor="student-note">Mes notes personnelles de révision</label>
              <textarea
                id="student-note"
                className="textarea"
                placeholder="Notez ici vos questions pour le prochain TD ou les points clés à retenir..."
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={savingProgress}
                onClick={() =>
                  saveLessonProgress(selectedLesson.id, selectedLesson.completed, noteDraft)
                }
              >
                Enregistrer la note
              </button>
              <button
                type="button"
                className={`btn ${selectedLesson.completed ? 'btn-secondary' : 'btn-teal'}`}
                disabled={savingProgress}
                onClick={() =>
                  saveLessonProgress(selectedLesson.id, !selectedLesson.completed, noteDraft)
                }
              >
                <CheckCircle2 size={16} />
                {selectedLesson.completed
                  ? 'Leçon terminée (cliquer pour annuler)'
                  : 'Marquer la leçon comme terminée'}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedAd && (
        <div className="modal-backdrop" onClick={() => setSelectedAd(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <span className="badge badge-cm">{selectedAd.category}</span>
                  {selectedAd.eventDate && (
                    <span className="badge badge-amber">{selectedAd.eventDate}</span>
                  )}
                </div>
                <h2 style={{ fontSize: '1.35rem' }}>{selectedAd.title}</h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                  Publié par : {selectedAd.sponsorOrSource}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedAd(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="lesson-prose">{selectedAd.content}</div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSelectedAd(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
