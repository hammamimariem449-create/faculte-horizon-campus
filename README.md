# Faculté Horizon — Portail Académique & Gestion Universitaire

Application web full-stack réalisée avec **JavaScript**, **Node.js** et **Next.js (App Router)** pour la gestion complète d’une faculté avec trois espaces protégés par formulaire de connexion.

## Espaces & Fonctionnalités

### 1. Connexion par formulaire (`/`)
- Authentification par e-mail et mot de passe via `POST /api/auth/login`.
- Hachage des mots de passe avec `crypto.scryptSync` (Node.js natif) et jetons de session signés `HMAC-SHA256` stockés en cookie `HttpOnly`.
- Redirection automatique selon le rôle : `/student`, `/professor` ou `/admin`.

### 2. Espace Étudiant (`/student`)
- **Emploi du temps** : planning hebdomadaire CM / TD / TP par jour avec salle et enseignant.
- **Mes Leçons** : lecture des chapitres publiés par les professeurs, ressources associées, validation de progression et prise de notes personnelles sauvegardées côté serveur.
- **Publicités & Annonces de la Faculté** : événements, bourses de mobilité, calendrier des examens et vie campus avec filtres par catégorie.

### 3. Espace Professeur (`/professor`)
- **Mon Emploi du temps** : séances d’enseignement assignées.
- **Gestion des Leçons** : création, édition, publication/brouillon et suppression de chapitres pour ses modules.
- **Modules & Étudiants** : vue des filières et étudiants inscrits.
- **Annonces Faculté** : consultation des annonces et publication d’avis étudiants.

### 4. Espace Administrateur (`/admin`)
- **Utilisateurs** : création, modification, suspension/activation et suppression des comptes Étudiants, Professeurs et Administrateurs.
- **Emploi du temps & Modules** : gestion du catalogue de modules et planification de créneaux horaires avec **détection automatique des conflits** (salle, professeur, filière).
- **Publicités Faculté** : création, modification, épinglage et suppression des annonces du campus.

## Comptes de démonstration

| Rôle | E-mail | Mot de passe |
| --- | --- | --- |
| Étudiant | `sara.bennani@horizon-fac.edu` | `Etudiant2026!` |
| Professeur | `prof.amine@horizon-fac.edu` | `Professeur2026!` |
| Administrateur | `admin@horizon-fac.edu` | `Admin2026!` |

## Lancement

```bash
npm install
npm run dev
```

Puis ouvrir `http://localhost:3000`.

Tests unitaires Node.js :

```bash
npm test
```
