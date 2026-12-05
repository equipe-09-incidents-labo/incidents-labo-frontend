## Description

<!-- Que fait cette PR et pourquoi ? 2-3 phrases. -->

## Issue liée

Closes #

## Branche (Gitflow)

- [ ] Le nom de la branche suit la convention : `feature/<nom>`, `release/<version>` ou `hotfix/<nom>`
- [ ] Cible correcte : `feature/*` → `develop` ; `release/*` et `hotfix/*` → `main` (puis report sur `develop`)
- [ ] Aucun push direct sur `main` ou `develop`

## Impact SemVer

- [ ] PATCH (correctif rétrocompatible)
- [ ] MINEUR (ajout rétrocompatible)
- [ ] MAJEUR (changement non rétrocompatible)
- [ ] Aucun (docs, CI, tests)

**Justification :** <!-- Pourquoi ce niveau ? Obligatoire pour une fonctionnalité ou une release. -->

## Vérifications de l'auteur

- [ ] `npm run lint` (oxlint) passe sans erreur
- [ ] `npm run build` passe
- [ ] Les tests passent (`npm test`) et le nouveau comportement est testé
- [ ] La CI est verte (aucune fusion sans CI verte)
- [ ] Commits atomiques, au format `feat:`, `fix:`, `refactor:`, etc.
- [ ] CHANGELOG.md mis à jour (obligatoire pour une PR `release/*`)
- [ ] Aucun secret, `console.log` de debug ou code commenté laissé dans le code

## Comment tester

<!-- Étapes pour vérifier manuellement. -->

1.
2.

## Revue (obligatoire : au moins un autre membre de l'équipe)

**Auteur :** @
**Réviseur (un autre membre de l'équipe) :** @

Checklist du réviseur :

- [ ] J'ai lu et compris tout le code de cette PR (je pourrais l'expliquer à la démonstration orale)
- [ ] Le code respecte la structure et les composants communs du projet
- [ ] Les tests couvrent le comportement ajouté ou modifié
- [ ] La CI est verte
- [ ] Je n'approuve qu'après avoir vérifié tout ce qui précède
