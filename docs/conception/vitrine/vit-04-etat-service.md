# VIT-04 · Page d’état du service et journal des nouveautés

| | |
|---|---|
| Module | [VIT](../../plan/modules/VIT-site-vitrine.md) · après VIT-06 (N5 : **avant VIT-03**) |
| Branche | `feat/vit-04-etat-service` |
| Rédigé par | agent Cursor, le 3 décembre 2026 |
| **Validé** | en attente |
| Dépend de | EXP-05 (supervision / sonde), VIT-06 (site en ligne) |

## 1. Objet et critère de « terminé »

- Une page publique `/<langue>/etat/` (nom exact § 3) qui montre l’état du service **sans aucune donnée d’école**.
- La page **lit la sonde de supervision** (ou son équivalent public déjà prévu par ME-21 / EXP-05), pas MySQL ni les API métier.
- Un **journal des nouveautés** par version (changelog public), rédigé sans promesse commerciale hors catalogue.
- Lien depuis le pied de page (Ressources) et, si retenu, depuis Sécurité.
- FR et EN ; build, tests, neutralité, axe, EP-19.

## 2. Ce qui existe

| Élément | Où | Suite |
|---|---|---|
| Santé API | `GET /api/supervision/sante` → `{ etat, base, solveur, erreurs }` (publique) | source possible pour un bandeau « API » |
| Page d’état du **service de sonde** | Better Stack / UptimeRobot (conception ME-21) | soit **iframe / lien** vers cette page, soit agrégation statique |
| Vitrine statique | Astro + Nginx | pas d’accès base ; tout affichage d’état est HTTP public ou fichier figé au build |
| Menu Ressources | `langues.js` → `RESSOURCES` | y ajouter la page |
| Nouveautés | absentes du site | fichier source versionné (JSON/MD) ou notes de release filtrées |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | L’état affiché est-il la **page du prestataire de sonde**, un **miroir** sur Planner, ou les deux ? | **Lien** vers la page d’état du prestataire (dès qu’EXP-05 est en service) **plus** un résumé local (vitrine + `/api/supervision/sante`) pour ne pas dépendre d’un iframe tiers (CSP) | | **oui** |
| 2 | Segment d’URL ? | `/etat/` · EN « Status » | | non |
| 3 | Quels composants montrer ? | Site vitrine, API (base), solveur ; **pas** StudyLib si retiré ; maintenance annoncée (dimanche 06–09 h, § 13.8) | | **oui** |
| 4 | Source du **journal des nouveautés** ? | Fichier `vitrine/src/donnees/nouveautes.json` (version, date, puces FR/EN), tenu à chaque release notable ; pas de scrape GitHub automatique | | **oui** |
| 5 | Fréquence de mise à jour de l’état sur le site statique ? | Lecture **côté client** de `/api/supervision/sante` (timeout court, repli « état inconnu ») ; la page sonde externe reste le détail | | **oui** (CSP / domaine API) |
| 6 | Faut-il authentifier quoi que ce soit ? | Non pour cette page ; `mesures` (jeton) **hors** vitrine | | non |

## 4. Solution (principe)

```mermaid
flowchart TB
    P["Page /etat/"] --> S["GET /api/supervision/sante"]
    P --> L["Lien page sonde externe"]
    P --> N["nouveautes.json"]
    S --> R["Résumé : ok / dégradé / indisponible / inconnu"]
```

- En-tête de page : état global dérivé des champs publics.
- Bloc maintenance : texte i18n + dates saisies dans le JSON quand une fenêtre est annoncée.
- Journal : liste inversée (récente en haut), sans notes internes.
- Aucun cookie, aucune mesure d’audience.

## 5. Fichiers créés ou modifiés (indicatif)

| Fichier | Rôle |
|---|---|
| `vitrine/src/pages/[lang]/etat.astro` | page |
| `vitrine/src/i18n/*/etat.json` | textes |
| `vitrine/src/donnees/nouveautes.json` | journal |
| `vitrine/src/components/etat/ResumeSante.astro` (+ JS) | lecture sonde |
| `langues.js`, `PiedDePage` / `RESSOURCES` | navigation |
| tests | § 8 |

## 6. Données et migration

- Aucune migration.
- Aucune donnée d’école : uniquement codes HTTP et mots-clés déjà publics.

## 7. Sécurité, isolation et exigences produit

- Ne pas exposer `SUPERVISION_TOKEN` ni `/mesures`.
- CSP : autoriser seulement l’origine API déjà prévue pour la vitrine / le reverse-proxy.
- EP-13 : pas nouvel envoi ; lecture navigateur → API.

## 7 bis. Études

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| ME-21 / EXP-05 | Conception supervision | appliquée | page d’état publique promise |
| N5 | Module VIT | appliquée | VIT-04 avant VIT-03, après mise en ligne |

## 7 ter. EP-18

| Contexte | Comportement | Preuve |
|---|---|---|
| A | sans objet | — |
| B | page légère ; si API injoignable → « état inconnu », le journal reste lisible hors ligne une fois chargé | timeout + repli testé |
| C | lisible projeté / imprimé | axe |

## 8. Tests

- Rendu avec sonde 200 / 503 / timeout (mock).
- Aucune clé privée dans le `dist/`.
- Journal : au moins une entrée de test ; FR/EN.
- Lien présent dans Ressources.

## 9. Étapes de livraison

1. Visa de ce plan (Q1, Q3–Q5).
2. EXP-05 en service (URL sonde réelle).
3. Code après VIT-06 déployé (ou en parallèle sur branche, fusion après).
4. Puis seulement VIT-03 (centre d’aide).

## 10. Risques et retour arrière

- CSP ou CORS mal réglés → page toujours « inconnu » : le lien prestataire reste la vérité.
- Retour arrière : retirer la page et l’entrée `RESSOURCES`.

## 11. Hors périmètre

- Graphiques Prometheus/Grafana, détail des mesures authentifiées, centre d’aide (VIT-03), formulaires.
