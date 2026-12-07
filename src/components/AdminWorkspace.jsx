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
  Pin,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X
} from 'lucide-react';
import PortalShell from './PortalShell';
import TimetableView from './TimetableView';
import { ROLE_LABELS } from '@/lib/roles';

export default function AdminWorkspace({ initialData }) {
  const [data, setData] = useState(initialData);
  const [activeTab, setActiveTab] = useState('overview');
  const [roleFilter, setRoleFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [filiereFilter, setFiliereFilter] = useState('all');

  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  // User Modal
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState({
    id: null,
    name: '',
    email: '',
    password: '',
    role: 'student',
    matricule: '',
    department: 'Faculté des Sciences & Technologies',
    filiere: 'L3 Informatique'
  });

  // Course Modal
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [courseForm, setCourseForm] = useState({
    code: '',
    title: '',
    filiere: 'L3 Informatique',
    semester: 'Semestre 5',
    professorId: initialData.professors?.[0]?.id || '',
    credits: 5,
    color: '#2563eb',
    description: ''
  });

  // Schedule Modal
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    courseId: initialData.courses?.[0]?.id || '',
    day: 'Lundi',
    startTime: '08:30',
    endTime: '10:30',
    room: 'Amphi Turing',
    sessionType: 'CM'
  });

  // Announcement Modal
  const [adModalOpen, setAdModalOpen] = useState(false);
  const [adForm, setAdForm] = useState({
    id: null,
    title: '',
    category: 'Événement',
    tag: 'À la une',
    sponsorOrSource: 'Direction de la Faculté',
    eventDate: '',
    targetAudience: 'all',
    pinned: true,
    summary: '',
    content: '',
    ctaLabel: 'En savoir plus'
  });

  async function refreshWorkspace() {
    const res = await fetch('/api/workspace', { cache: 'no-store' });
    if (res.ok) {
      setData(await res.json());
    }
  }

  function openNewUser() {
    setFeedback({ type: '', text: '' });
    setUserForm({
      id: null,
      name: '',
      email: '',
      password: '',
      role: 'student',
      matricule: '',
      department: 'Faculté des Sciences & Technologies',
      filiere: data.filieres[0] || 'L3 Informatique'
    });
    setUserModalOpen(true);
  }

  function openEditUser(u) {
    setFeedback({ type: '', text: '' });
    setUserForm({
      id: u.id,
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      matricule: u.matricule || '',
      department: u.department || '',
      filiere: u.filiere || data.filieres[0]
    });
    setUserModalOpen(true);
  }

  async function handleSaveUser(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const isEdit = Boolean(userForm.id);
      const url = isEdit ? `/api/users/${userForm.id}` : '/api/users';
      const payload = { ...userForm };
      if (isEdit && !payload.password) delete payload.password;

      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: json.error || 'Erreur lors de la sauvegarde.' });
        return;
      }
      await refreshWorkspace();
      setUserModalOpen(false);
      setFeedback({
        type: 'success',
        text: isEdit ? 'Compte utilisateur mis à jour.' : 'Nouveau compte créé.'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleUserActive(u) {
    setFeedback({ type: '', text: '' });
    const res = await fetch(`/api/users/${u.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !u.active })
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: 'error', text: json.error || 'Action impossible.' });
      return;
    }
    await refreshWorkspace();
  }

  async function handleDeleteUser(id) {
    setFeedback({ type: '', text: '' });
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: 'error', text: json.error || 'Suppression impossible.' });
      return;
    }
    await refreshWorkspace();
    setFeedback({ type: 'success', text: 'Utilisateur supprimé.' });
  }

  async function handleCreateCourse(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseForm)
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: json.error || 'Création impossible.' });
        return;
      }
      await refreshWorkspace();
      setCourseModalOpen(false);
      setFeedback({ type: 'success', text: 'Module ajouté au catalogue.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCourse(id) {
    const res = await fetch(`/api/courses/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshWorkspace();
      setFeedback({ type: 'success', text: 'Module et séances associées supprimés.' });
    }
  }

  async function handleCreateSchedule(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scheduleForm)
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: json.error || 'Conflit détecté.' });
        return;
      }
      await refreshWorkspace();
      setScheduleModalOpen(false);
      setFeedback({ type: 'success', text: 'Séance ajoutée à l’emploi du temps.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSchedule(id) {
    const res = await fetch(`/api/schedules/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshWorkspace();
      setFeedback({ type: 'success', text: 'Séance retirée de l’emploi du temps.' });
    }
  }

  function openNewAd() {
    setFeedback({ type: '', text: '' });
    setAdForm({
      id: null,
      title: '',
      category: 'Événement',
      tag: 'À la une',
      sponsorOrSource: 'Direction de la Faculté',
      eventDate: '',
      targetAudience: 'all',
      pinned: true,
      summary: '',
      content: '',
      ctaLabel: 'En savoir plus'
    });
    setAdModalOpen(true);
  }

  function openEditAd(ad) {
    setFeedback({ type: '', text: '' });
    setAdForm({ ...ad });
    setAdModalOpen(true);
  }

  async function handleSaveAd(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const isEdit = Boolean(adForm.id);
      const url = isEdit ? `/api/announcements/${adForm.id}` : '/api/announcements';
      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adForm)
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: json.error || 'Erreur lors de la publication.' });
        return;
      }
      await refreshWorkspace();
      setAdModalOpen(false);
      setFeedback({
        type: 'success',
        text: isEdit ? 'Publicité mise à jour.' : 'Publicité publiée sur le portail.'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePinAd(ad) {
    const res = await fetch(`/api/announcements/${ad.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pinned: !ad.pinned })
    });
    if (res.ok) await refreshWorkspace();
  }

  async function handleDeleteAd(id) {
    const res = await fetch(`/api/announcements/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshWorkspace();
      setFeedback({ type: 'success', text: 'Publicité supprimée.' });
    }
  }

  const navItems = [
    { id: 'overview', label: 'Vue globale', icon: LayoutDashboard },
    {
      id: 'users',
      label: 'Utilisateurs',
      icon: Users,
      badge: data.stats.totalUsers
    },
    {
      id: 'schedules',
      label: 'Emploi du temps',
      icon: CalendarDays,
      badge: data.stats.schedulesCount
    },
    {
      id: 'announcements',
      label: 'Publicités Faculté',
      icon: Megaphone,
      badge: data.stats.announcementsCount
    }
  ];

  const filteredUsers = (data.users || []).filter((u) => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const q = userSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.matricule || '').toLowerCase().includes(q);
    return matchRole && matchQ;
  });

  const filteredSchedules =
    filiereFilter === 'all'
      ? data.schedules
      : data.schedules.filter((s) => s.filiere === filiereFilter);

  return (
    <PortalShell
      user={data.user}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      title="Espace Administrateur"
      subtitle="Pilotage des comptes, planification académique et diffusion des publicités facultaires"
    >
      {feedback.text && !userModalOpen && !courseModalOpen && !scheduleModalOpen && !adModalOpen && (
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
                <div className="kpi-label">Étudiants</div>
                <div className="kpi-value">{data.stats.studentsCount}</div>
                <div className="kpi-sub">Inscrits au portail</div>
              </div>
              <div className="kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                <Users size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Professeurs</div>
                <div className="kpi-value">{data.stats.professorsCount}</div>
                <div className="kpi-sub">{data.stats.coursesCount} modules actifs</div>
              </div>
              <div className="kpi-icon" style={{ background: '#f0fdfa', color: '#0d9488' }}>
                <UserCheck size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Créneaux planifiés</div>
                <div className="kpi-value">{data.stats.schedulesCount}</div>
                <div className="kpi-sub">{data.stats.lessonsCount} leçons publiées</div>
              </div>
              <div className="kpi-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
                <CalendarDays size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Publicités Faculté</div>
                <div className="kpi-value">{data.stats.announcementsCount}</div>
                <div className="kpi-sub">Campagnes &amp; avis actifs</div>
              </div>
              <div className="kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
                <Megaphone size={20} />
              </div>
            </div>
          </div>

          <div className="two-col">
            <div className="panel">
              <div className="panel-header">
                <h2>Actions rapides d’administration</h2>
              </div>
              <div style={{ display: 'grid', gap: 12 }}>
                <button
                  type="button"
                  className="demo-btn"
                  onClick={() => {
                    setActiveTab('users');
                    openNewUser();
                  }}
                >
                  <div>
                    <strong>Créer un compte Étudiant ou Professeur</strong>
                    <span>Attribution immédiate du matricule, rôle et mot de passe</span>
                  </div>
                  <UserPlus size={18} color="#2563eb" />
                </button>

                <button
                  type="button"
                  className="demo-btn"
                  onClick={() => {
                    setActiveTab('schedules');
                    setScheduleModalOpen(true);
                  }}
                >
                  <div>
                    <strong>Planifier un créneau d’emploi du temps</strong>
                    <span>Vérification automatique des conflits salle / professeur</span>
                  </div>
                  <CalendarDays size={18} color="#4f46e5" />
                </button>

                <button
                  type="button"
                  className="demo-btn"
                  onClick={() => {
                    setActiveTab('announcements');
                    openNewAd();
                  }}
                >
                  <div>
                    <strong>Diffuser une publicité ou annonce facultaire</strong>
                    <span>Événements, bourses, examens, partenaires campus</span>
                  </div>
                  <Megaphone size={18} color="#0d9488" />
                </button>
              </div>
            </div>

            <div className="panel">
              <div className="panel-header">
                <h2>Dernières leçons créées sur le campus</h2>
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                {data.lessons.slice(0, 4).map((l) => (
                  <div key={l.id} className="slot-card" style={{ borderLeftColor: l.courseColor, marginBottom: 0 }}>
                    <div className="slot-top">
                      <span className="font-mono" style={{ fontSize: '0.78rem', color: '#2563eb' }}>
                        {l.courseCode} · {l.chapter}
                      </span>
                      <span className={`badge ${l.published ? 'badge-tp' : 'badge-amber'}`}>
                        {l.published ? 'Publiée' : 'Brouillon'}
                      </span>
                    </div>
                    <div className="slot-title">{l.title}</div>
                    <div className="slot-meta">
                      <span>{l.professorName}</span>
                      <span>{l.courseFiliere}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'users' && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Gestion des Étudiants, Professeurs &amp; Administrateurs</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                Créez, modifiez ou suspendez les comptes d’accès au portail.
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={openNewUser}>
              <UserPlus size={16} /> Nouvel utilisateur
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
            <div className="filter-bar">
              {[
                { id: 'all', label: 'Tous' },
                { id: 'student', label: 'Étudiants' },
                { id: 'professor', label: 'Professeurs' },
                { id: 'admin', label: 'Administrateurs' }
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`chip ${roleFilter === r.id ? 'active' : ''}`}
                  onClick={() => setRoleFilter(r.id)}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="input-wrap" style={{ width: 260 }}>
              <Search size={15} className="input-icon" />
              <input
                type="search"
                className="input with-icon"
                placeholder="Nom, e-mail ou matricule..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Matricule</th>
                  <th>Nom &amp; E-mail</th>
                  <th>Rôle</th>
                  <th>Filière / Département</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="font-mono">{u.matricule}</td>
                    <td>
                      <strong>{u.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{u.email}</div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          u.role === 'student'
                            ? 'badge-cm'
                            : u.role === 'professor'
                              ? 'badge-tp'
                              : 'badge-td'
                        }`}
                      >
                        {ROLE_LABELS[u.role]}
                      </span>
                    </td>
                    <td>{u.filiere || u.department}</td>
                    <td>
                      <span className={`badge ${u.active ? 'badge-tp' : 'badge-amber'}`}>
                        {u.active ? 'Actif' : 'Suspendu'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEditUser(u)}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleToggleUserActive(u)}
                        >
                          {u.active ? 'Suspendre' : 'Activer'}
                        </button>
                        {u.id !== data.user.id && (
                          <button
                            type="button"
                            className="btn btn-danger-ghost btn-sm"
                            onClick={() => handleDeleteUser(u.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'schedules' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>Modules de cours ({data.courses.length})</h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                  Catalogue des matières attribuées aux professeurs.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setFeedback({ type: '', text: '' });
                  setCourseForm({
                    ...courseForm,
                    professorId: data.professors?.[0]?.id || ''
                  });
                  setCourseModalOpen(true);
                }}
              >
                <BookOpen size={16} /> Nouveau module
              </button>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Intitulé</th>
                    <th>Filière</th>
                    <th>Professeur responsable</th>
                    <th>Crédits</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.courses.map((c) => (
                    <tr key={c.id}>
                      <td className="font-mono"><strong>{c.code}</strong></td>
                      <td>{c.title}</td>
                      <td><span className="badge badge-cm">{c.filiere}</span></td>
                      <td>{c.professorName}</td>
                      <td className="font-mono">{c.credits} ECTS</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => handleDeleteCourse(c.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>Emploi du temps global</h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                  Détection automatique des chevauchements de salle, de professeur et de filière.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <select
                  className="select"
                  style={{ width: 220 }}
                  value={filiereFilter}
                  onChange={(e) => setFiliereFilter(e.target.value)}
                >
                  <option value="all">Toutes les filières</option>
                  {data.filieres.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setFeedback({ type: '', text: '' });
                    setScheduleForm({
                      ...scheduleForm,
                      courseId: data.courses?.[0]?.id || ''
                    });
                    setScheduleModalOpen(true);
                  }}
                >
                  <Plus size={16} /> Ajouter un créneau
                </button>
              </div>
            </div>

            <TimetableView schedules={filteredSchedules} daysOrder={data.daysOrder} showFiliere />

            <div className="table-wrap" style={{ marginTop: 18 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Jour &amp; Horaire</th>
                    <th>Module</th>
                    <th>Type</th>
                    <th>Filière</th>
                    <th>Salle</th>
                    <th>Professeur</th>
                    <th>Supprimer</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSchedules.map((s) => (
                    <tr key={s.id}>
                      <td className="font-mono">{s.day} · {s.startTime}–{s.endTime}</td>
                      <td><strong>{s.courseCode}</strong> {s.courseTitle}</td>
                      <td><span className="badge badge-cm">{s.sessionType}</span></td>
                      <td>{s.filiere}</td>
                      <td>{s.room}</td>
                      <td>{s.professorName}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => handleDeleteSchedule(s.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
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
              <h2>Publicités &amp; Communications de la Faculté</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
                Gérez les annonces visibles sur l’espace étudiant et professeur.
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={openNewAd}>
              <Plus size={16} /> Nouvelle publicité
            </button>
          </div>

          <div className="cards-grid">
            {data.announcements.map((ad) => (
              <article key={ad.id} className={`ad-card ${ad.pinned ? 'pinned' : ''}`}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                    <span className="badge badge-cm">{ad.category}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <span className="badge badge-slate">
                        {ad.targetAudience === 'all'
                          ? 'Tous'
                          : ad.targetAudience === 'students'
                            ? 'Étudiants'
                            : 'Professeurs'}
                      </span>
                      {ad.pinned && (
                        <span className="badge badge-amber">
                          <Pin size={11} /> Épinglée
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>{ad.title}</h3>
                  <p style={{ margin: '0 0 10px', fontSize: '0.86rem', color: '#475569' }}>
                    {ad.summary}
                  </p>
                  <div style={{ fontSize: '0.79rem', color: '#64748b' }}>
                    {ad.sponsorOrSource} {ad.eventDate ? `· ${ad.eventDate}` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid #e2e8f0' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openEditAd(ad)}
                  >
                    <Edit3 size={13} /> Modifier
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleTogglePinAd(ad)}
                  >
                    <Pin size={13} /> {ad.pinned ? 'Désépingler' : 'Épingler'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => handleDeleteAd(ad.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* USER MODAL */}
      {userModalOpen && (
        <div className="modal-backdrop" onClick={() => setUserModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2>{userForm.id ? 'Modifier le compte' : 'Créer un compte universitaire'}</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setUserModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            {feedback.type === 'error' && (
              <div className="alert-error"><AlertCircle size={17} /><span>{feedback.text}</span></div>
            )}
            <form onSubmit={handleSaveUser}>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="usr-name">Nom complet</label>
                  <input
                    id="usr-name"
                    className="input"
                    value={userForm.name}
                    onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="usr-role">Rôle</label>
                  <select
                    id="usr-role"
                    className="select"
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  >
                    <option value="student">Étudiant</option>
                    <option value="professor">Professeur</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="usr-email">E-mail universitaire</label>
                  <input
                    id="usr-email"
                    type="email"
                    className="input"
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="usr-pass">
                    Mot de passe {userForm.id ? '(laisser vide pour conserver)' : ''}
                  </label>
                  <input
                    id="usr-pass"
                    type="password"
                    className="input"
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    required={!userForm.id}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="usr-mat">Matricule</label>
                  <input
                    id="usr-mat"
                    className="input"
                    placeholder="Auto si vide"
                    value={userForm.matricule}
                    onChange={(e) => setUserForm({ ...userForm, matricule: e.target.value })}
                  />
                </div>
                {userForm.role === 'student' ? (
                  <div className="field">
                    <label htmlFor="usr-filiere">Filière</label>
                    <select
                      id="usr-filiere"
                      className="select"
                      value={userForm.filiere}
                      onChange={(e) => setUserForm({ ...userForm, filiere: e.target.value })}
                    >
                      {data.filieres.map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="field">
                    <label htmlFor="usr-dept">Département</label>
                    <input
                      id="usr-dept"
                      className="input"
                      value={userForm.department}
                      onChange={(e) => setUserForm({ ...userForm, department: e.target.value })}
                    />
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Shield size={16} /> {saving ? 'Enregistrement…' : 'Enregistrer le compte'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COURSE MODAL */}
      {courseModalOpen && (
        <div className="modal-backdrop" onClick={() => setCourseModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2>Nouveau module d’enseignement</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCourseModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            {feedback.type === 'error' && (
              <div className="alert-error"><AlertCircle size={17} /><span>{feedback.text}</span></div>
            )}
            <form onSubmit={handleCreateCourse}>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="crs-code">Code module</label>
                  <input
                    id="crs-code"
                    className="input"
                    placeholder="Ex: INF-315"
                    value={courseForm.code}
                    onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="crs-filiere">Filière</label>
                  <select
                    id="crs-filiere"
                    className="select"
                    value={courseForm.filiere}
                    onChange={(e) => setCourseForm({ ...courseForm, filiere: e.target.value })}
                  >
                    {data.filieres.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="crs-title">Intitulé du module</label>
                <input
                  id="crs-title"
                  className="input"
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="crs-prof">Professeur responsable</label>
                  <select
                    id="crs-prof"
                    className="select"
                    value={courseForm.professorId}
                    onChange={(e) => setCourseForm({ ...courseForm, professorId: e.target.value })}
                    required
                  >
                    {(data.professors || []).map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="crs-credits">Crédits ECTS</label>
                  <input
                    id="crs-credits"
                    type="number"
                    min="1"
                    max="12"
                    className="input"
                    value={courseForm.credits}
                    onChange={(e) => setCourseForm({ ...courseForm, credits: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="crs-desc">Description</label>
                <textarea
                  id="crs-desc"
                  className="textarea"
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Création…' : 'Créer le module'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SCHEDULE MODAL */}
      {scheduleModalOpen && (
        <div className="modal-backdrop" onClick={() => setScheduleModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2>Planifier un créneau horaire</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setScheduleModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            {feedback.type === 'error' && (
              <div className="alert-error"><AlertCircle size={17} /><span>{feedback.text}</span></div>
            )}
            <form onSubmit={handleCreateSchedule}>
              <div className="field">
                <label htmlFor="sch-course">Module</label>
                <select
                  id="sch-course"
                  className="select"
                  value={scheduleForm.courseId}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, courseId: e.target.value })}
                  required
                >
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title} ({c.filiere})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="sch-day">Jour</label>
                  <select
                    id="sch-day"
                    className="select"
                    value={scheduleForm.day}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, day: e.target.value })}
                  >
                    {data.daysOrder.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="sch-type">Type de séance</label>
                  <select
                    id="sch-type"
                    className="select"
                    value={scheduleForm.sessionType}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, sessionType: e.target.value })}
                  >
                    <option value="CM">CM (Cours Magistral)</option>
                    <option value="TD">TD (Travaux Dirigés)</option>
                    <option value="TP">TP (Travaux Pratiques)</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="sch-start">Début</label>
                  <input
                    id="sch-start"
                    type="time"
                    className="input"
                    value={scheduleForm.startTime}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="sch-end">Fin</label>
                  <input
                    id="sch-end"
                    type="time"
                    className="input"
                    value={scheduleForm.endTime}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="sch-room">Salle / Amphithéâtre</label>
                <input
                  id="sch-room"
                  className="input"
                  value={scheduleForm.room}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, room: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Vérification…' : 'Ajouter à l’emploi du temps'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ANNOUNCEMENT MODAL */}
      {adModalOpen && (
        <div className="modal-backdrop" onClick={() => setAdModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2>{adForm.id ? 'Modifier la publicité' : 'Nouvelle publicité de la faculté'}</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAdModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            {feedback.type === 'error' && (
              <div className="alert-error"><AlertCircle size={17} /><span>{feedback.text}</span></div>
            )}
            <form onSubmit={handleSaveAd}>
              <div className="field">
                <label htmlFor="ad-title">Titre</label>
                <input
                  id="ad-title"
                  className="input"
                  value={adForm.title}
                  onChange={(e) => setAdForm({ ...adForm, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="ad-cat">Catégorie</label>
                  <select
                    id="ad-cat"
                    className="select"
                    value={adForm.category}
                    onChange={(e) => setAdForm({ ...adForm, category: e.target.value })}
                  >
                    <option value="Événement">Événement</option>
                    <option value="Bourse & Mobilité">Bourse &amp; Mobilité</option>
                    <option value="Examens">Examens</option>
                    <option value="Vie Campus">Vie Campus</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="ad-aud">Public ciblé</label>
                  <select
                    id="ad-aud"
                    className="select"
                    value={adForm.targetAudience}
                    onChange={(e) => setAdForm({ ...adForm, targetAudience: e.target.value })}
                  >
                    <option value="all">Tout le campus</option>
                    <option value="students">Étudiants uniquement</option>
                    <option value="professors">Professeurs uniquement</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="ad-source">Organisme / Sponsor</label>
                  <input
                    id="ad-source"
                    className="input"
                    value={adForm.sponsorOrSource}
                    onChange={(e) => setAdForm({ ...adForm, sponsorOrSource: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="ad-date">Date / Échéance</label>
                  <input
                    id="ad-date"
                    className="input"
                    placeholder="Ex: 20 Décembre 2026"
                    value={adForm.eventDate}
                    onChange={(e) => setAdForm({ ...adForm, eventDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="ad-summary">Résumé accrocheur</label>
                <input
                  id="ad-summary"
                  className="input"
                  value={adForm.summary}
                  onChange={(e) => setAdForm({ ...adForm, summary: e.target.value })}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="ad-content">Contenu détaillé</label>
                <textarea
                  id="ad-content"
                  className="textarea"
                  value={adForm.content}
                  onChange={(e) => setAdForm({ ...adForm, content: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(adForm.pinned)}
                    onChange={(e) => setAdForm({ ...adForm, pinned: e.target.checked })}
                  />
                  Épingler en haut des annonces
                </label>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Enregistrement…' : 'Publier l’annonce'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
