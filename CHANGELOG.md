# Changelog

Toutes les modifications notables de `incidents-labo-frontend` sont listées ici.
Ce projet suit le [versionnage sémantique (SemVer)](https://semver.org/lang/fr/).

## [1.1.0] - 2026-12-13

### Ajouté

- Filtrage et recherche avancée des incidents (`FiltresIncidents`, hook `useDebounce`).
- Export CSV des incidents filtrés (`telechargerFichier.js`).
- Affichage de l'historique horodaté des statuts dans `DetailIncident` et verrouillage des incidents fermés.
- Page `Statistiques par local` (`/statistiques`) avec lien dans la barre de navigation.
- Mise à jour du `README.md` avec les badges CI/SonarCloud et les instructions de déploiement.

## [1.0.0] - 2026-12-10

### Ajouté

- Refonte visuelle complète et extraction de composants réutilisables (badges, cartes, champs).
- Suite de tests automatisés Vitest et couverture envoyée à SonarCloud.
- `Dockerfile` multi-stage (`nginx-unprivileged` sur port `8080`) et configuration `nginx.conf`.
- Pipeline CI/CD GitHub Actions indépendant (oxlint, build, Vitest, SonarCloud, Trivy, GHCR, Release).

### Corrigé

- Ajout de `await` sur `navigate` dans `CreerIncident.jsx`.
- Mise à jour des paquets Alpine (`apk upgrade`) dans le Dockerfile pour corriger les vulnérabilités Trivy.
