#!/usr/bin/env node
/**
 * Serveur de démonstration (étude MOB-ODOO) : répond à l'application mobile avec des fichiers JSON
 * conformes au contrat (docs/schemas/), à la place de Planner. Le dossier de données peut être celui
 * des exemples ou celui produit par l'adaptateur Odoo. L'application n'est pas modifiée : seule son
 * adresse change (EXPO_PUBLIC_API_URL). Ne sert qu'en local : aucun accès réel, aucune base.
 *
 * Fichiers lus (dans le dossier, sans cas) : connexion.json, emploi-du-temps.json, alertes.json, annonces.json.
 * Avec --exemples <cas>, ils viennent de docs/samples/<schéma>.<cas>.json (nominal, limite, vide).
 *
 * Lancement : node scripts/serveur-demo-odoo.mjs [--dossier <dir> | --exemples nominal] [--port 3100] [--decaler]
 *   --decaler : ramène les dates des séances à la semaine en cours (les exemples datent de décembre 2026).
 * Routes servies : /api/auth/{login,me,refresh,logout}, /api/push-tokens (accepté, non gardé), /api/emplois-du-temps/moi, /api/notifications/user/:id[/non-lues],
 * /api/annonces[/:id[/lue]]. Tout le reste répond 404 (quiz, jeux, bibliothèque : hors démonstration).
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOSSIER_EXEMPLES, validerFichier } from './validate-json.mjs';

const NOMS = ['connexion', 'emploi-du-temps', 'alertes', 'annonces'];
const JOUR = 864e5;
const iso = (d) => d.toISOString().slice(0, 10);
const decaler = (date, n) => iso(new Date(Date.parse(`${date}T12:00:00Z`) + n * JOUR));

/** Fichier d'une donnée : dossier libre (nom simple) ou exemples (nom.cas) */
export const cheminDonnee = ({ dossier, exemples }, nom) => (dossier ? path.join(dossier, `${nom}.json`) : path.join(DOSSIER_EXEMPLES, `${nom}.${exemples}.json`));

/** Lit et valide les quatre fichiers ; lève une erreur lisible au premier non conforme. */
export const chargerDonnees = (source) => {
  const donnees = {};
  for (const nom of NOMS) {
    const fichier = cheminDonnee(source, nom);
    if (!fs.existsSync(fichier)) throw new Error(`Fichier absent : ${fichier}`);
    const erreurs = validerFichier(nom, fichier);
    if (erreurs.length) throw new Error(`${fichier} n'est pas conforme :\n  ${erreurs.slice(0, 8).join('\n  ')}`);
    donnees[nom] = JSON.parse(fs.readFileSync(fichier, 'utf8'));
  }
  return donnees;
};

/** Décale toutes les dates du jour (séances, événements, examens) pour que le début tombe sur `aujourdhui`. */
export const decalerAAujourdhui = (edt, aujourdhui) => {
  const n = Math.round((Date.parse(`${aujourdhui}T12:00:00Z`) - Date.parse(`${edt.du}T12:00:00Z`)) / JOUR);
  const d = (v) => (v ? decaler(v, n) : v);
  return {
    ...edt, du: d(edt.du), au: d(edt.au),
    seances: edt.seances.map((s) => ({ ...s, date_seance: d(s.date_seance), date_seance_initiale: d(s.date_seance_initiale) })),
    evenements: edt.evenements.map((e) => ({ ...e, date_debut: d(e.date_debut), date_fin: d(e.date_fin) })),
    examens: edt.examens.map((x) => ({ ...x, date: d(x.date) })),
  };
};

/** Réponse de /emplois-du-temps/moi pour la période demandée (la période est celle de la requête, comme le serveur). */
export const emploiPourPeriode = (edt, du, au) => ({
  ...edt, du, au,
  seances: edt.seances.filter((s) => s.date_seance >= du && s.date_seance <= au),
  evenements: edt.evenements.filter((e) => e.date_debut <= au && e.date_fin >= du),
  examens: edt.examens.filter((x) => x.date >= du && x.date <= au),
});

export const creerServeur = (donnees) => http.createServer((req, res) => {
  const url = new URL(req.url, 'http://local');
  const envoyer = (statut, corps) => { res.writeHead(statut, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(corps === undefined ? '' : JSON.stringify(corps)); };
  const p = url.pathname.replace(/\/$/, '');
  const m = req.method;
  req.resume();
  if (m === 'POST' && p === '/api/auth/login') return envoyer(200, { message: 'Connexion réussie', ...donnees.connexion });
  // Enregistrement des notifications push (mobile/src/push.js:34,43) : accepté sans rien garder
  if (p.startsWith('/api/push-tokens') && (m === 'POST' || m === 'DELETE')) return envoyer(200, {});
  if (m === 'GET' && p === '/api/auth/me') return envoyer(200, { user: donnees.connexion.user });
  if (m === 'POST' && p === '/api/auth/refresh') return envoyer(200, { access_token: donnees.connexion.access_token, refresh_token: donnees.connexion.refresh_token });
  if (m === 'POST' && p === '/api/auth/logout') return envoyer(200, { message: 'Déconnexion réussie' });
  if (m === 'GET' && p === '/api/emplois-du-temps/moi') {
    const du = url.searchParams.get('du') ?? donnees['emploi-du-temps'].du;
    const au = url.searchParams.get('au') ?? donnees['emploi-du-temps'].au;
    return envoyer(200, emploiPourPeriode(donnees['emploi-du-temps'], du, au));
  }
  if (m === 'GET' && /^\/api\/notifications\/user\/\d+(\/non-lues)?$/.test(p)) return envoyer(200, donnees.alertes.filter((a) => !p.endsWith('non-lues') || !a.lue));
  if (m === 'GET' && p === '/api/annonces') return envoyer(200, donnees.annonces);
  const annonce = p.match(/^\/api\/annonces\/(\d+)(\/lue)?$/);
  if (annonce) {
    const trouvee = donnees.annonces.annonces.find((a) => String(a.id) === annonce[1]);
    return trouvee ? envoyer(200, trouvee) : envoyer(404, { message: 'Annonce introuvable' });
  }
  return envoyer(404, { message: `Hors démonstration : ${m} ${p}` });
});

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const valeur = (nom) => (args.includes(nom) ? args[args.indexOf(nom) + 1] : undefined);
  const source = { dossier: valeur('--dossier'), exemples: valeur('--exemples') ?? (valeur('--dossier') ? undefined : 'nominal') };
  const port = Number(valeur('--port') ?? 3100);
  try {
    const donnees = chargerDonnees(source);
    if (args.includes('--decaler')) donnees['emploi-du-temps'] = decalerAAujourdhui(donnees['emploi-du-temps'], iso(new Date()));
    creerServeur(donnees).listen(port, '0.0.0.0', () => console.log(`Serveur de démonstration sur http://0.0.0.0:${port}/api (données : ${source.dossier ?? `exemples ${source.exemples}`})`));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
