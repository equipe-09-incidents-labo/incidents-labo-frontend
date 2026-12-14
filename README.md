# incidents-labo-api — Frontend

[![CI](https://github.com/equipe-09-incidents-labo/incidents-labo-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/equipe-09-incidents-labo/incidents-labo-frontend/actions/workflows/ci.yml)
[![Quality gate status](https://sonarcloud.io/api/project_badges/measure?project=equipe-09-incidents-labo_incidents-labo-frontend&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=equipe-09-incidents-labo_incidents-labo-frontend)

Interface React 19 (Vite 8) permettant de consulter les locaux et postes informatiques,
signaler des incidents, filtrer/exporter les signalements et suivre les statistiques par local.
Elle consomme l'API REST de `incidents-labo-backend` (aucune donnée mockée en production).

## Démarrer en local

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:5173`. En développement, les appels vers `/api/...`
sont redirigés vers `http://localhost:8080` via le proxy configuré dans `vite.config.js`.

## Lint, tests et build de production

```bash
npm run lint
npm run test:coverage
npm run build
```

Les fichiers statiques sont générés dans `dist/`.

## Structure du projet

| Dossier          | Rôle                                                                  |
| ---------------- | --------------------------------------------------------------------- |
| `src/api`        | Client HTTP centralisé (`fetch`) vers l'API REST et tests unitaires   |
| `src/pages`      | Les 6 pages de l'application et leurs tests Vitest                    |
| `src/components` | Composants réutilisables (navigation, filtres, badges, cartes, états) |
| `src/hooks`      | Hook `useDebounce` pour la recherche fluide                           |
| `src/utils`      | Utilitaire de téléchargement de fichiers (`telechargerFichier.js`)    |
| `src/index.css`  | Thème personnalisé, palette CSS et mise en page responsive            |

## Pages et fonctionnalités (v1.1.0 — SemVer MINEUR)

| Route                     | Page                   | Description                                                           |
| ------------------------- | ---------------------- | --------------------------------------------------------------------- |
| `/`                       | Liste des locaux       | Affiche tous les locaux avec accès aux postes                         |
| `/locaux/:localId/postes` | Postes d'un local      | Liste et état des postes d'un local                                   |
| `/incidents`              | Liste des incidents    | Recherche, filtres (local, priorité, statut, dates) et export CSV     |
| `/incidents/nouveau`      | Signaler un incident   | Formulaire de création d'un signalement                               |
| `/incidents/:id`          | Détail d'un incident   | Fiche complète, changement de statut et historique horodaté           |
| `/statistiques`           | Statistiques par local | Incidents ouverts, temps moyen de résolution et poste le plus signalé |

## Personnalisation visuelle et architecture

L'interface de base a été retravaillée : nouvelle identité visuelle et palette CSS, extraction
de composants dédiés (`BadgePriorite`, `BadgeStatut`, `BadgePoste`, `CarteLien`, `CartePoste`,
`CarteIncident`, `ChampSelect`, `FiltresIncidents`), navigation enrichie et couverture de tests
Vitest + Testing Library.

## Pipeline CI/CD, Docker et déploiement Kubernetes (AKS)

- **Docker** : `Dockerfile` multi-stage (`node:22-alpine` -> `nginxinc/nginx-unprivileged:alpine`,
  port `8080`, `nginx.conf` avec repli React Router `try_files` vers `/index.html`).
- **CI/CD** (`.github/workflows/ci.yml`) : `oxlint`, build Vite, tests Vitest + couverture,
  SonarCloud, build Docker + scan Trivy, publication GHCR (`ghcr.io/equipe-09-incidents-labo/incidents-labo-frontend`)
  et GitHub Release automatique sur tag `v*.*.*`.
- **Kubernetes / AKS** : déployé conjointement avec le backend via le chart Helm situé dans
  `incidents-labo-backend/helm/incidents-labo/`. L'Ingress NGINX route `/api` vers le backend
  (`8080`) et `/` vers ce frontend (`8080`).
  Voir `CHANGELOG.md` pour l'historique des versions.
