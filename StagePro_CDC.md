# StagePro — Cahier des Charges
**Version 1.1 — Révisée | Avril 2026 | Destinataire : Antigravity IDE**

---

## Table des matières

1. [Présentation du projet](#1-présentation-du-projet)
2. [Rôles utilisateurs et gestion des accès](#2-rôles-utilisateurs-et-gestion-des-accès)
3. [Modèle de données — Utilisateur](#3-modèle-de-données--utilisateur)
4. [Workflow principal](#4-workflow-principal)
5. [Stack technique](#5-stack-technique)
6. [Endpoints API principaux](#6-endpoints-api-principaux)
7. [Sécurité](#7-sécurité)
8. [Livrables attendus](#8-livrables-attendus)

---

## 1. Présentation du projet

StagePro est une plateforme numérique de gestion des stages académiques. Elle connecte les étudiants, les entreprises et les équipes pédagogiques autour d'un workflow centralisé couvrant la publication d'offres, les candidatures, la convention de stage et l'évaluation finale.

Le projet comprend **trois produits interconnectés** partageant le même backend :

- **Application web** — React 18 + Vite + TailwindCSS
- **Application mobile iOS & Android** — React Native + Expo
- **API REST backend** — Django 5 + Django REST Framework + PostgreSQL

---

## 2. Rôles utilisateurs et gestion des accès

### 2.1 Les quatre rôles

| Rôle | Créé par | Accès plateforme |
|------|----------|------------------|
| Étudiant | Inscription publique (`/register`) | Offres, candidatures, convention, rapport, évaluation |
| Entreprise | Inscription publique (`/register`) | Offres publiées, candidatures reçues, conventions, évaluations |
| Chef de Département | Django Admin uniquement | Conventions département, rapports, notes, statistiques |
| Admin StagePro | Django Admin uniquement | Accès complet à toute la plateforme + configuration |

---

### 2.2 Inscription publique — Rôles disponibles

Le formulaire d'inscription public (`/register`) propose **uniquement** deux rôles :
- Étudiant
- Entreprise

> ⚠️ **Les rôles `Chef de Département` et `Admin StagePro` n'apparaissent JAMAIS dans le formulaire d'inscription public.** Ils sont créés et assignés exclusivement via l'interface Django Admin par un superuser technique.

---

### 2.3 Les deux niveaux d'administration — distinction claire

|  | Django Admin (`/admin/`) | Admin StagePro (`role='Admin'`) |
|--|--------------------------|----------------------------------|
| **Nature** | Interface technique Django auto-générée | Interface fonctionnelle de la plateforme StagePro |
| **Accès** | Superuser (`is_staff=True`) — développeurs uniquement | Utilisateur avec `role='Admin'` — gestionnaire fonctionnel |
| **Créé via** | `manage.py createsuperuser` ou commande dédiée | Assigné par un superuser depuis Django Admin |
| **Authentification** | Session Django (formulaire `/admin/login/`) | JWT comme tous les autres utilisateurs StagePro |
| **Usage** | Manipuler la BDD, déboguer, créer Chef/Admin | Gérer utilisateurs, établissements, modérer offres, exports |
| **Visible par les utilisateurs finaux** | ❌ Non — réservé aux développeurs | ✅ Oui — même portail que les autres rôles |

> ℹ️ **Un Admin StagePro (`role='Admin'`) a `is_staff=False` et ne peut pas accéder à `/admin/`.** Inversement, un superuser Django n'a pas nécessairement le rôle `Admin` dans la plateforme StagePro. Ce sont deux choses **indépendantes**.

---

### 2.4 Création des comptes Admin et Chef de Département

#### Procédure via Django Admin

1. Se connecter sur `/admin/` avec les identifiants superuser
2. Créer un nouvel objet `Utilisateur` avec l'email et le mot de passe
3. Assigner le champ `role = 'Admin'` ou `'Chef_Departement'`
4. Pour un Chef de Département : créer aussi l'objet `Chef_de_Département` lié et assigner le département
5. Envoyer les identifiants à l'utilisateur par email sécurisé

#### Commandes `manage.py` dédiées (à livrer)

```bash
# Créer un Admin StagePro
python manage.py create_admin --email admin@stagepro.mr --password ****

# Créer un Chef de Département
python manage.py create_chef --email chef@univ.mr --departement "Informatique"
```

---

### 2.5 Permissions détaillées par rôle

#### Étudiant
- Consulter et rechercher les offres (filtres avancés)
- Postuler à une offre (profil complet + email vérifié requis)
- Suivre ses candidatures (En attente / Acceptée / Refusée / Retirée)
- Retirer une candidature en attente
- Télécharger, signer et uploader la convention de stage
- Soumettre son rapport de stage (PDF/DOCX, max 10 Mo)
- Consulter son évaluation après publication

#### Entreprise
- Créer et gérer le profil de l'entreprise
- Publier, modifier et archiver des offres
- Consulter les candidatures reçues par offre
- Accepter ou refuser des candidatures (motif optionnel)
- Signer la convention de stage
- Remplir le formulaire d'évaluation du stagiaire en fin de stage

#### Chef de Département
- Consulter les conventions en attente de validation (**son département uniquement**)
- Valider ou refuser une convention (motif obligatoire si refus)
- Accéder à la liste des étudiants de son département
- Télécharger et noter les rapports de stage (/20)
- Consulter les statistiques de placement du département

#### Admin StagePro
- CRUD complet sur tous les utilisateurs (activer/désactiver/réinitialiser)
- Gérer les établissements et leurs départements
- Assigner les chefs de département
- Modérer les offres publiées par les entreprises
- Configurer les paramètres système (SMTP, templates, domaines)
- Exporter des rapports globaux (CSV, Excel)

---

## 3. Modèle de données — Utilisateur

Le modèle `Utilisateur` étend `AbstractUser` de Django. Le champ `role` contrôle les accès dans l'API via des classes de permission DRF personnalisées (`IsEtudiant`, `IsEntreprise`, `IsChefDepartement`, `IsAdmin`).

| Champ | Type | Description |
|-------|------|-------------|
| `id_utilisateur` | INT — PK AUTO | Identifiant unique |
| `courriel` | VARCHAR(255) UNIQUE | Champ de login (`USERNAME_FIELD`) |
| `mot_de_passe_hache` | VARCHAR(255) | Hashé bcrypt — jamais stocké en clair |
| `role` | ENUM | `Étudiant` \| `Entreprise` \| `Chef_Departement` \| `Admin` |
| `is_verified` | BOOLEAN — default `False` | Email vérifié avant accès aux fonctionnalités |
| `is_staff` | BOOLEAN — default `False` | Accès Django Admin — réservé superusers techniques |
| `cree_le` | DATETIME — auto | Date de création du compte |
| `mis_a_jour_le` | DATETIME — auto | Dernière modification |

> ✅ **`is_staff` et `role` sont deux champs indépendants.** Un utilisateur avec `role='Admin'` a `is_staff=False`. Un superuser technique a `is_staff=True` mais pas nécessairement un rôle métier StagePro.

### Autres entités principales

| Table | Clé étrangère | Description |
|-------|---------------|-------------|
| `Étudiant` | `id_utilisateur` (OneToOne) | Profil étudiant : CV, département, niveau académique |
| `Entreprise` | `id_utilisateur` (OneToOne) | Profil entreprise : logo, description, contact |
| `Chef_de_Département` | `id_utilisateur` (OneToOne) + `id_departement` | Lié à un seul département |
| `Établissement` | — | Nom, adresse, site web |
| `Département` | `id_etablissement` | Appartient à un établissement |
| `Offre_de_Stage` | `id_entreprise` | Titre, description, dates, gratification, places |
| `Candidature` | `id_etudiant` + `id_offre` | UNIQUE sur les deux — statut ENUM |
| `Convention_de_Stage` | `id_candidature` (UNIQUE) | PDF généré, statut signatures, validation |
| `Rapport_de_Stage` | `id_etudiant` + `id_offre` (UNIQUE) | Fichier PDF/DOCX + note /20 |
| `Évaluation_de_Stage` | `id_candidature` (UNIQUE) | 5 critères notés /5 par l'entreprise |

---

## 4. Workflow principal

| Étape | Acteur | Action | Résultat |
|-------|--------|--------|----------|
| 1 | Entreprise | Publie une offre | Offre visible dans la liste publique |
| 2 | Étudiant | Postule à l'offre | Candidature créée en statut `En_attente` |
| 3 | Entreprise | Accepte la candidature | Statut → `Acceptée` + Convention PDF générée automatiquement (Celery) |
| 4 | Étudiant | Signe et uploade la convention | `signe_par_etudiant_le` enregistré |
| 5 | Entreprise | Signe la convention | `signe_par_entreprise_le` enregistré |
| 6 | Chef de Département | Valide la convention | Statut → `Validée` — stage peut commencer |
| 7 | Étudiant | Soumet le rapport de stage | Fichier PDF/DOCX stocké sur S3 |
| 8 | Chef de Département | Note le rapport (/20) | Note visible par l'étudiant |
| 9 | Entreprise | Évalue le stagiaire | Formulaire multi-critères enregistré |

### Transitions d'état — Candidature

```
En_attente ──► Acceptée   (Entreprise accepte → génère convention)
           ──► Refusée    (Entreprise refuse → notification email)
           ──► Retirée    (Étudiant se retire avant décision)
```

### Transitions d'état — Convention

```
En_attente_validation ──► Validée  (Chef de Département valide)
                      ──► Refusée  (Chef de Département refuse + motif obligatoire)
```

---

## 5. Stack technique

| Couche | Technologie | Rôle |
|--------|-------------|------|
| **Backend** | Django 5 + DRF + SimpleJWT | API REST, logique métier, auth JWT |
| **Base de données** | MySQL 8.0+ | Stockage principal — Recherche Full-Text |
| **Tâches async** | Celery + Redis | Emails, génération PDF, push notifications |
| **Génération PDF** | WeasyPrint | Conventions de stage auto-générées |
| **Stockage fichiers** | AWS S3 / Cloudflare R2 | CV, lettres, conventions, rapports (URLs signées 15 min) |
| **Frontend Web** | React 18 + Vite + TailwindCSS + React Query | SPA responsive, cache serveur, formulaires Zod |
| **Mobile** | React Native + Expo SDK 52 + NativeWind | iOS & Android — même API Django |
| **Auth mobile** | expo-secure-store + Biométrie | Tokens chiffrés niveau OS |
| **Push Notifications** | Expo Push Notifications (FCM + APNs) | Notifications iOS & Android |
| **CI/CD** | GitHub Actions + Vercel (web) + EAS (mobile) | Déploiement automatisé |

### Structure des apps Django

```
backend/
├── accounts/        # Auth, Utilisateur, Étudiant, Entreprise, Chef_de_Département
├── etablissements/  # Établissement, Département
├── offres/          # Offre_de_Stage — CRUD, recherche, filtres
├── candidatures/    # Candidature — transitions d'état
├── conventions/     # Convention_de_Stage — génération PDF, signatures, validation
├── rapports/        # Rapport_de_Stage — soumission, notation
├── evaluations/     # Évaluation_de_Stage — formulaire multi-critères
└── notifications/   # Notifications in-app + email async
```

---

## 6. Endpoints API principaux

Base URL : `https://api.stagepro.mr/api/v1/`

| Méthode | Endpoint | Rôle | Description |
|---------|----------|------|-------------|
| `POST` | `/auth/register/` | Public | Inscription **Étudiant ou Entreprise uniquement** |
| `POST` | `/auth/login/` | Public | Connexion → access token (15 min) + refresh (7 j) |
| `POST` | `/auth/refresh/` | Public | Rafraîchir l'access token (rotation activée) |
| `POST` | `/auth/logout/` | Tous | Blacklister le refresh token |
| `GET` | `/auth/me/` | Tous | Profil utilisateur connecté |
| `PATCH` | `/auth/me/` | Tous | Modifier son profil |
| `GET` | `/offres/` | Tous | Liste offres — filtres : domaine, durée, gratification, lieu |
| `POST` | `/offres/` | Entreprise | Publier une offre |
| `PUT` | `/offres/{id}/` | Entreprise (propriétaire) | Modifier une offre |
| `GET` | `/offres/mes-offres/` | Entreprise | Offres de l'entreprise connectée |
| `POST` | `/candidatures/` | Étudiant | Postuler (profil complet requis) |
| `GET` | `/candidatures/mes-candidatures/` | Étudiant | Ses propres candidatures |
| `GET` | `/candidatures/offre/{id}/` | Entreprise | Candidats pour une offre |
| `PATCH` | `/candidatures/{id}/statut/` | Entreprise | Accepter / Refuser un candidat |
| `DELETE` | `/candidatures/{id}/` | Étudiant | Retirer sa candidature (si `En_attente`) |
| `GET` | `/conventions/` | Tous (filtrée par rôle) | Liste des conventions accessibles |
| `POST` | `/conventions/{id}/signer-etudiant/` | Étudiant | Upload PDF signé |
| `POST` | `/conventions/{id}/signer-entreprise/` | Entreprise | Confirmation signature |
| `POST` | `/conventions/{id}/valider/` | Chef Dépt. | Valider la convention |
| `POST` | `/conventions/{id}/refuser/` | Chef Dépt. | Refuser + motif obligatoire |
| `POST` | `/rapports/` | Étudiant | Soumettre rapport (convention `Validée` requise) |
| `PATCH` | `/rapports/{id}/noter/` | Chef Dépt. | Attribuer note /20 + commentaire |
| `POST` | `/evaluations/` | Entreprise | Évaluation fin de stage (5 critères /5) |
| `GET` | `/stats/departement/` | Chef Dépt. | KPIs du département |
| `GET` | `/admin/utilisateurs/` | Admin StagePro | Gestion complète des utilisateurs |

---

## 7. Sécurité

- Chaque endpoint DRF vérifie : **token JWT valide** + **rôle autorisé** + **ownership de l'objet**
- Le rôle est encodé dans le payload du JWT — vérifié à chaque requête sans appel BDD supplémentaire
- Rate limiting : 100 req/min sur `/auth/`, 1 000 req/min sur les autres endpoints
- Blocage 15 min après 5 échecs de connexion consécutifs
- Fichiers uploadés : types MIME validés côté serveur, noms anonymisés (UUID), accès via URLs signées S3 (15 min)
- HTTPS obligatoire en production — headers : `HSTS`, `X-Frame-Options: DENY`, `CSP`, `X-Content-Type-Options: nosniff`
- Mots de passe hashés bcrypt (coût 12) — jamais loggés en clair
- Un Chef de Département ne peut accéder **qu'aux données de son département**

> ❌ **Le rôle `Admin StagePro` donne accès au backoffice fonctionnel de la plateforme. Il ne donne PAS accès à `/admin/` (Django Admin).** Ces deux interfaces sont protégées indépendamment.

---

## 8. Livrables attendus

| Livrable | Format | Notes |
|----------|--------|-------|
| Code source backend | Repository Git (Django) | Tests pytest inclus, couverture > 80% |
| Code source web | Repository Git (React) | Build Vite, composants documentés |
| Code source mobile | Repository Git (React Native) | Build EAS configuré iOS + Android |
| Documentation API | OpenAPI 3.0 (drf-spectacular) | Auto-générée, disponible sur `/api/docs/` |
| Commandes manage.py | `create_admin` + `create_chef` | Pour créer Admin et Chef de Département |
| Guide installation | `README.md` | Setup local en < 30 minutes |
| Variables d'environnement | `.env.example` | Toutes les variables documentées |
| Builds mobiles | APK + IPA (via EAS) | Version testable sur devices réels |

### Variables d'environnement requises

```env
# Django
SECRET_KEY=
DEBUG=false
ALLOWED_HOSTS=api.stagepro.mr
DATABASE_URL=mysql://user:pass@host:3306/stagepro
REDIS_URL=redis://:pass@host:6379/0

# Stockage
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET_NAME=stagepro-files-prod

# Email
SENDGRID_API_KEY=
DEFAULT_FROM_EMAIL=noreply@stagepro.mr

# JWT
JWT_ACCESS_LIFETIME_MINUTES=15
JWT_REFRESH_LIFETIME_DAYS=7

# Frontend
FRONTEND_URL=https://stagepro.mr
CORS_ALLOWED_ORIGINS=https://stagepro.mr

# Monitoring
SENTRY_DSN=
```

---

*StagePro — Cahier des Charges v1.1 — Antigravity IDE — Avril 2026*
