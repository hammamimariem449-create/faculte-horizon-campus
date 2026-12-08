'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  Mail,
  Megaphone,
  ShieldCheck
} from 'lucide-react';

const DEMO_ACCOUNTS = [
  {
    roleLabel: 'Espace Étudiant',
    name: 'Sara Bennani · L3 Info',
    email: 'sara.bennani@horizon-fac.edu',
    pass: 'Etudiant2026!',
    badge: 'Étudiant',
    badgeClass: 'badge-cm'
  },
  {
    roleLabel: 'Espace Professeur',
    name: 'Dr. Amine El Idrissi',
    email: 'prof.amine@horizon-fac.edu',
    pass: 'Professeur2026!',
    badge: 'Professeur',
    badgeClass: 'badge-tp'
  },
  {
    roleLabel: 'Espace Administrateur',
    name: 'Youssef Tazi · Scolarité',
    email: 'admin@horizon-fac.edu',
    pass: 'Admin2026!',
    badge: 'Admin',
    badgeClass: 'badge-td'
  }
];

export default function LoginPortal() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Veuillez saisir votre e-mail universitaire et votre mot de passe.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Échec de la connexion.');
        setLoading(false);
        return;
      }

      router.push(data.redirectTo || '/');
      router.refresh();
    } catch {
      setError('Impossible de joindre le serveur d’authentification.');
      setLoading(false);
    }
  }

  function fillCredentials(account) {
    setEmail(account.email);
    setPassword(account.pass);
    setError('');
  }

  return (
    <div className="login-shell">
      <section className="login-hero">
        <div className="login-brand">
          <div className="brand-mark">
            <GraduationCap size={24} />
          </div>
          <div>
            <div className="font-display" style={{ fontSize: '1.18rem', fontWeight: 700 }}>
              Faculté Horizon
            </div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Campus Numérique · Sciences &amp; Technologies
            </div>
          </div>
        </div>

        <div className="login-hero-body">
                   <div className="login-eyebrow">
            <ShieldCheck size={14} />
            Portail Étudiants, Professeurs &amp; Scolarité
          </div>
          <h1 className="login-hero-title">
            Un seul portail pour piloter la vie académique de la faculté.
          </h1>
          <p className="login-hero-desc">
            Connectez-vous via le formulaire pour accéder immédiatement à votre
            espace personnalisé selon votre statut universitaire.
          </p>

          <div className="hero-pillars">
            <div className="hero-pillar">
              <div className="hero-pillar-icon">
                <CalendarDays size={18} />
              </div>
              <div>
                <h4>Espace Étudiant</h4>
                <p>
                  Emploi du temps hebdomadaire, leçons de cours interactives avec suivi
                  de progression et publicités de la faculté.
                </p>
              </div>
            </div>

            <div className="hero-pillar">
              <div className="hero-pillar-icon" style={{ color: '#2dd4bf', background: 'rgba(13,148,136,0.2)' }}>
                <BookOpen size={18} />
              </div>
              <div>
                <h4>Espace Professeur</h4>
                <p>
                  Publication et édition des chapitres de cours, planning des séances
                  CM/TD/TP et suivi des promotions.
                </p>
              </div>
            </div>

            <div className="hero-pillar">
              <div className="hero-pillar-icon" style={{ color: '#a5b4fc', background: 'rgba(79,70,229,0.24)' }}>
                <Megaphone size={18} />
              </div>
              <div>
                <h4>Espace Administrateur</h4>
                <p>
                  Gestion des comptes, construction de l’emploi du temps sans conflits
                  et diffusion des annonces officielles.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="login-hero-footer">
          <span>Année Universitaire 2026–2027</span>
          <span className="font-mono">HTTP-Only Session · HMAC-SHA256</span>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="login-card-header">
            <h2>Connexion au portail</h2>
            <p>
              Entrez vos identifiants académiques pour ouvrir votre espace Étudiant,
              Professeur ou Administrateur.
            </p>
          </div>

          {error && (
            <div className="alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="login-email">Adresse e-mail universitaire</label>
              <div className="input-wrap">
                <Mail size={17} className="input-icon" />
                <input
                  id="login-email"
                  type="email"
                  className="input with-icon"
                  placeholder="prenom.nom@horizon-fac.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="login-password">Mot de passe</label>
              <div className="input-wrap">
                <Lock size={17} className="input-icon" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input with-icon with-action"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Afficher ou masquer le mot de passe"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
              style={{ padding: '12px 16px', marginTop: 6 }}
            >
              <LogIn size={18} />
              {loading ? 'Vérification en cours…' : 'Se connecter à mon espace'}
            </button>
          </form>

          <div className="demo-accounts-box">
            <div className="demo-accounts-title">
              Comptes de démonstration (clic pour pré-remplir le formulaire)
            </div>
            <div className="demo-grid">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  className="demo-btn"
                  onClick={() => fillCredentials(acc)}
                >
                  <div>
                    <strong>{acc.roleLabel} — {acc.name}</strong>
                    <span>{acc.email} · {acc.pass}</span>
                  </div>
                  <span className={`badge ${acc.badgeClass}`}>{acc.badge}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
