import { hashPassword } from './crypto.js';

export const FILIERES = [
  'L3 Informatique',
  'M1 Intelligence Artificielle',
  'L2 Mathématiques Appliquées'
];

export const DAYS_ORDER = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi'
];

export function createInitialSeed() {
  const now = '2026-12-01T08:00:00.000Z';

  const users = [
    {
      id: 'usr-admin-1',
      name: 'Youssef Tazi',
      email: 'admin@horizon-fac.edu',
      passwordHash: hashPassword('Admin2026!'),
      role: 'admin',
      matricule: 'ADM-001',
      department: 'Direction Académique & Scolarité',
      filiere: null,
      avatarColor: '#1e3a8a',
      active: true,
      createdAt: now
    },
    {
      id: 'usr-prof-1',
      name: 'Dr. Amine El Idrissi',
      email: 'prof.amine@horizon-fac.edu',
      passwordHash: hashPassword('Professeur2026!'),
      role: 'professor',
      matricule: 'PRF-104',
      department: 'Informatique & Systèmes Distribués',
      filiere: null,
      avatarColor: '#0d9488',
      active: true,
      createdAt: now
    },
    {
      id: 'usr-prof-2',
      name: 'Pr. Nadia Chraibi',
      email: 'prof.nadia@horizon-fac.edu',
      passwordHash: hashPassword('Professeur2026!'),
      role: 'professor',
      matricule: 'PRF-118',
      department: 'Mathématiques & Intelligence Artificielle',
      filiere: null,
      avatarColor: '#4f46e5',
      active: true,
      createdAt: now
    },
    {
      id: 'usr-stu-1',
      name: 'Sara Bennani',
      email: 'sara.bennani@horizon-fac.edu',
      passwordHash: hashPassword('Etudiant2026!'),
      role: 'student',
      matricule: 'ETU-2026-0412',
      department: 'Faculté des Sciences & Technologies',
      filiere: 'L3 Informatique',
      avatarColor: '#2563eb',
      active: true,
      createdAt: now
    },
    {
      id: 'usr-stu-2',
      name: 'Karim Mansouri',
      email: 'karim.mansouri@horizon-fac.edu',
      passwordHash: hashPassword('Etudiant2026!'),
      role: 'student',
      matricule: 'ETU-2026-0519',
      department: 'Faculté des Sciences & Technologies',
      filiere: 'L3 Informatique',
      avatarColor: '#0284c7',
      active: true,
      createdAt: now
    },
    {
      id: 'usr-stu-3',
      name: 'Lina Kaddouri',
      email: 'lina.kaddouri@horizon-fac.edu',
      passwordHash: hashPassword('Etudiant2026!'),
      role: 'student',
      matricule: 'ETU-2026-0783',
      department: 'Faculté des Sciences & Technologies',
      filiere: 'M1 Intelligence Artificielle',
      avatarColor: '#7c3aed',
      active: true,
      createdAt: now
    }
  ];

  const courses = [
    {
      id: 'crs-1',
      code: 'INF-301',
      title: 'Architecture Web & Node.js',
      filiere: 'L3 Informatique',
      semester: 'Semestre 5',
      professorId: 'usr-prof-1',
      credits: 6,
      color: '#2563eb',
      description:
        'Conception d’applications full-stack modernes avec Node.js, Next.js, API REST sécurisées et gestion de données.'
    },
    {
      id: 'crs-2',
      code: 'INF-304',
      title: 'Bases de Données Avancées',
      filiere: 'L3 Informatique',
      semester: 'Semestre 5',
      professorId: 'usr-prof-1',
      credits: 5,
      color: '#0d9488',
      description:
        'Modélisation relationnelle et NoSQL, indexation B-Tree, transactions ACID et optimisation des requêtes.'
    },
    {
      id: 'crs-3',
      code: 'MAT-312',
      title: 'Probabilités & Apprentissage Statistique',
      filiere: 'L3 Informatique',
      semester: 'Semestre 5',
      professorId: 'usr-prof-2',
      credits: 5,
      color: '#4f46e5',
      description:
        'Chaînes de Markov, estimation bayésienne, régression linéaire et fondements mathématiques du Machine Learning.'
    },
    {
      id: 'crs-4',
      code: 'INF-308',
      title: 'Réseaux & Sécurité Applicative',
      filiere: 'L3 Informatique',
      semester: 'Semestre 5',
      professorId: 'usr-prof-2',
      credits: 4,
      color: '#0284c7',
      description:
        'Protocoles TCP/IP, TLS, authentification par jetons signés, prévention XSS/CSRF et durcissement serveur.'
    },
    {
      id: 'crs-5',
      code: 'IA-401',
      title: 'Réseaux de Neurones & Deep Learning',
      filiere: 'M1 Intelligence Artificielle',
      semester: 'Semestre 7',
      professorId: 'usr-prof-2',
      credits: 6,
      color: '#7c3aed',
      description:
        'Rétropropagation, architectures CNN et Transformers, régularisation et déploiement de modèles.'
    }
  ];

  const schedules = [
    {
      id: 'sch-1',
      courseId: 'crs-1',
      filiere: 'L3 Informatique',
      professorId: 'usr-prof-1',
      day: 'Lundi',
      startTime: '08:30',
      endTime: '10:30',
      room: 'Amphi Turing',
      sessionType: 'CM'
    },
    {
      id: 'sch-2',
      courseId: 'crs-3',
      filiere: 'L3 Informatique',
      professorId: 'usr-prof-2',
      day: 'Lundi',
      startTime: '10:45',
      endTime: '12:45',
      room: 'Salle B-204',
      sessionType: 'TD'
    },
    {
      id: 'sch-3',
      courseId: 'crs-2',
      filiere: 'L3 Informatique',
      professorId: 'usr-prof-1',
      day: 'Mardi',
      startTime: '14:00',
      endTime: '16:00',
      room: 'Labo Info 03',
      sessionType: 'TP'
    },
    {
      id: 'sch-4',
      courseId: 'crs-4',
      filiere: 'L3 Informatique',
      professorId: 'usr-prof-2',
      day: 'Mercredi',
      startTime: '08:30',
      endTime: '10:30',
      room: 'Amphi Euler',
      sessionType: 'CM'
    },
    {
      id: 'sch-5',
      courseId: 'crs-1',
      filiere: 'L3 Informatique',
      professorId: 'usr-prof-1',
      day: 'Jeudi',
      startTime: '10:45',
      endTime: '12:45',
      room: 'Labo Info 01',
      sessionType: 'TP'
    },
    {
      id: 'sch-6',
      courseId: 'crs-2',
      filiere: 'L3 Informatique',
      professorId: 'usr-prof-1',
      day: 'Vendredi',
      startTime: '08:30',
      endTime: '10:30',
      room: 'Salle C-102',
      sessionType: 'CM'
    },
    {
      id: 'sch-7',
      courseId: 'crs-3',
      filiere: 'L3 Informatique',
      professorId: 'usr-prof-2',
      day: 'Vendredi',
      startTime: '14:00',
      endTime: '16:00',
      room: 'Salle B-201',
      sessionType: 'CM'
    },
    {
      id: 'sch-8',
      courseId: 'crs-5',
      filiere: 'M1 Intelligence Artificielle',
      professorId: 'usr-prof-2',
      day: 'Mardi',
      startTime: '08:30',
      endTime: '10:30',
      room: 'Amphi Lovelace',
      sessionType: 'CM'
    }
  ];

  const lessons = [
    {
      id: 'les-1',
      courseId: 'crs-1',
      professorId: 'usr-prof-1',
      chapter: 'Chapitre 1',
      title: 'Architecture App Router Next.js & Runtime Node.js',
      summary:
        'Comprendre la séparation Server/Client Components, le routage dynamique et les Route Handlers Node.js.',
      content:
        'Objectifs pédagogiques :\n1. Maîtriser l’arborescence App Router (page.js, layout.js, route.js).\n2. Exécuter des opérations Node.js côté serveur (lecture/écriture fs, crypto, validation).\n3. Protéger les routes API par cookies HTTP-only signés.\n\nPoints clés à retenir :\n- Les Route Handlers s’exécutent exclusivement côté serveur Node.js.\n- Évitez d’exposer des secrets dans les composants clients ("use client").\n\nExercice pratique :\nImplémentez un endpoint GET/POST /api/lessons avec vérification de session et contrôle d’accès par rôle.',
      durationMinutes: 45,
      resourceLabel: 'Support PDF — Module INF-301 (Ch.1)',
      resourceUrl: 'https://nextjs.org/docs/app',
      published: true,
      createdAt: '2026-12-02T09:00:00.000Z',
      updatedAt: '2026-12-02T09:00:00.000Z'
    },
    {
      id: 'les-2',
      courseId: 'crs-1',
      professorId: 'usr-prof-1',
      chapter: 'Chapitre 2',
      title: 'Authentification sécurisée par formulaire et HMAC',
      summary:
        'Mise en œuvre d’un formulaire de connexion robuste, hachage scrypt et gestion des sessions multi-rôles.',
      content:
        'Objectifs pédagogiques :\n1. Ne jamais stocker de mots de passe en clair : utiliser crypto.scryptSync avec sel aléatoire.\n2. Signer les jetons de session avec HMAC-SHA256 et comparer via timingSafeEqual.\n3. Rediriger chaque profil (Étudiant, Professeur, Administrateur) vers son espace dédié.\n\nPoints clés à retenir :\n- Toujours valider les entrées côté serveur même si le formulaire valide côté client.\n- Utiliser SameSite=Lax et HttpOnly sur le cookie de session.',
      durationMinutes: 55,
      resourceLabel: 'Fiche Mémo — Node.js Crypto',
      resourceUrl: 'https://nodejs.org/api/crypto.html',
      published: true,
      createdAt: '2026-12-03T11:30:00.000Z',
      updatedAt: '2026-12-03T11:30:00.000Z'
    },
    {
      id: 'les-3',
      courseId: 'crs-2',
      professorId: 'usr-prof-1',
      chapter: 'Chapitre 1',
      title: 'Indexation B-Tree et plans d’exécution SQL',
      summary:
        'Analyser EXPLAIN ANALYZE et choisir les bons index composites pour accélérer les jointures.',
      content:
        'Objectifs pédagogiques :\n1. Lire un arbre de plan d’exécution (Seq Scan vs Index Scan).\n2. Comprendre la cardinalité et l’ordre des colonnes dans un index composite.\n3. Éviter la sur-indexation sur les tables à forte fréquence d’écriture.\n\nExercice dirigé :\nOptimisez la requête de recherche de l’emploi du temps par filière et jour de semaine.',
      durationMinutes: 50,
      resourceLabel: 'TP Guidé — Optimisation SQL',
      resourceUrl: 'https://www.postgresql.org/docs/current/indexes.html',
      published: true,
      createdAt: '2026-12-04T10:15:00.000Z',
      updatedAt: '2026-12-04T10:15:00.000Z'
    },
    {
      id: 'les-4',
      courseId: 'crs-3',
      professorId: 'usr-prof-2',
      chapter: 'Chapitre 1',
      title: 'Inférence Bayésienne & Théorème de Bayes appliqué',
      summary:
        'Calcul de probabilités a posteriori, vraisemblance et application à la classification Naive Bayes.',
      content:
        'Objectifs pédagogiques :\n1. Distinguer probabilité a priori, vraisemblance et probabilité a posteriori.\n2. Appliquer la règle de Bayes sur des données académiques réelles.\n3. Mettre en œuvre un classifieur probabiliste simple.\n\nFormule fondamentale :\nP(H|E) = [P(E|H) · P(H)] / P(E)',
      durationMinutes: 60,
      resourceLabel: 'Série TD n°2 — Probabilités',
      resourceUrl: 'https://en.wikipedia.org/wiki/Bayes%27_theorem',
      published: true,
      createdAt: '2026-12-04T15:00:00.000Z',
      updatedAt: '2026-12-04T15:00:00.000Z'
    },
    {
      id: 'les-5',
      courseId: 'crs-4',
      professorId: 'usr-prof-2',
      chapter: 'Chapitre 1',
      title: 'Contrôle d’accès RBAC & Défense contre XSS/CSRF',
      summary:
        'Bonnes pratiques de sécurité pour les portails universitaires multi-utilisateurs.',
      content:
        'Objectifs pédagogiques :\n1. Appliquer le principe du moindre privilège entre Étudiant, Professeur et Administrateur.\n2. Échapper les sorties et sécuriser les cookies de session.\n\nÀ préparer pour mercredi :\nRevue des en-têtes HTTP de sécurité sur un serveur Next.js.',
      durationMinutes: 40,
      resourceLabel: 'Guide OWASP Top 10',
      resourceUrl: 'https://owasp.org/www-project-top-ten/',
      published: true,
      createdAt: '2026-12-05T08:45:00.000Z',
      updatedAt: '2026-12-05T08:45:00.000Z'
    },
    {
      id: 'les-6',
      courseId: 'crs-5',
      professorId: 'usr-prof-2',
      chapter: 'Chapitre 1',
      title: 'Mécanisme d’Attention & Architecture Transformer',
      summary:
        'Self-Attention multi-têtes, encodage positionnel et entraînement des modèles de langage.',
      content:
        'Objectifs pédagogiques :\n1. Dériver l’équation Scaled Dot-Product Attention.\n2. Comprendre le rôle des matrices Q, K, V et du masquage causal.',
      durationMinutes: 65,
      resourceLabel: 'Article de référence — Attention',
      resourceUrl: 'https://arxiv.org/abs/1706.03762',
      published: true,
      createdAt: '2026-12-05T14:20:00.000Z',
      updatedAt: '2026-12-05T14:20:00.000Z'
    }
  ];

  const lessonProgress = [
    {
      id: 'prg-1',
      studentId: 'usr-stu-1',
      lessonId: 'les-1',
      completed: true,
      completedAt: '2026-12-04T18:10:00.000Z',
      note: 'Bien revoir la différence entre middleware et Route Handlers.'
    }
  ];

  const announcements = [
    {
      id: 'ann-1',
      title: 'Hackathon Campus Horizon 2026 — Inscriptions Ouvertes',
      category: 'Événement',
      tag: 'À la une',
      sponsorOrSource: 'Bureau des Étudiants & Pôle Innovation',
      eventDate: '19–20 Décembre 2026',
      targetAudience: 'all',
      pinned: true,
      summary:
        '48h pour concevoir une solution numérique pour la vie étudiante. 15 000 DH de dotations et mentorat par des entreprises partenaires.',
      content:
        'La Faculté des Sciences & Technologies organise la 5e édition du Hackathon Horizon Campus dans le Grand Hall Innovation.\n\nÉquipes de 3 à 4 étudiants (toutes filières confondues). Petit-déjeuner, dîners et espace nuit sécurisé offerts par nos sponsors tech.\n\nLieu : Bâtiment D — Espace Coworking & Amphi Turing.\nClôture des inscriptions : 15 décembre à 23h59.',
      ctaLabel: 'Dossier au BDE (Salle A-04)',
      createdBy: 'usr-admin-1',
      createdAt: '2026-12-05T09:00:00.000Z'
    },
    {
      id: 'ann-2',
      title: 'Campagne Bourses d’Excellence & Mobilité Erasmus+ 2027',
      category: 'Bourse & Mobilité',
      tag: 'Opportunité',
      sponsorOrSource: 'Service des Relations Internationales',
      eventDate: 'Date limite : 22 Décembre 2026',
      targetAudience: 'students',
      pinned: true,
      summary:
        'Les étudiants de L3 et M1 ayant une moyenne ≥ 14/20 peuvent déposer leur dossier de mobilité internationale pour le semestre de printemps.',
      content:
        'Pièces à fournir au guichet des Relations Internationales (Bâtiment Administratif, 1er étage) :\n• Relevés de notes des 2 derniers semestres\n• Lettre de motivation & CV académique\n• Deux lettres de recommandation de vos professeurs\n\nRéunion d’information mardi à 12h45 en Amphi Euler.',
      ctaLabel: 'Permanence Mardi 12h45',
      createdBy: 'usr-admin-1',
      createdAt: '2026-12-04T14:00:00.000Z'
    },
    {
      id: 'ann-3',
      title: 'Calendrier Prévisionnel des Examens — Semestre Impair',
      category: 'Examens',
      tag: 'Officiel',
      sponsorOrSource: 'Direction Académique & Scolarité',
      eventDate: 'Du 11 au 23 Janvier 2027',
      targetAudience: 'all',
      pinned: false,
      summary:
        'Les épreuves finales de L2, L3 et M1 débuteront le lundi 11 janvier. La carte étudiante est obligatoire pour accéder aux amphithéâtres.',
      content:
        'Les listes de répartition par salle seront affichées 72h avant chaque épreuve sur votre espace étudiant.\n\nToute réclamation concernant un chevauchement d’épreuve doit être signalée à la scolarité avant le 24 décembre.',
      ctaLabel: 'Consulter la Scolarité',
      createdBy: 'usr-admin-1',
      createdAt: '2026-12-03T16:30:00.000Z'
    },
    {
      id: 'ann-4',
      title: 'Partenariat Bibliothèque Numérique & Accès IEEE / ACM',
      category: 'Vie Campus',
      tag: 'Ressources',
      sponsorOrSource: 'Bibliothèque Universitaire Centrale',
      eventDate: 'Accès actif 24h/24',
      targetAudience: 'all',
      pinned: false,
      summary:
        'Votre compte facultaire vous donne désormais un accès illimité aux revues scientifiques IEEE Xplore, ACM et Springer depuis le campus.',
      content:
        'Profitez des 40 postes de travail silencieux nouvellement équipés au 2e étage de la Bibliothèque Centrale, ouverts jusqu’à 21h00 du lundi au samedi pendant la période de révisions.',
      ctaLabel: 'Horaires : 08h00 – 21h00',
      createdBy: 'usr-admin-1',
      createdAt: '2026-12-02T11:00:00.000Z'
    }
  ];

  return {
    users,
    courses,
    schedules,
    lessons,
    lessonProgress,
    announcements
  };
}
