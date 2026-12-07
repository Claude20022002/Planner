#!/usr/bin/env node
/**
 * Validation d'un fichier JSON contre un schéma de docs/schemas/ (contrat d'échange avec le
 * système d'une école, étude MOB-ODOO). Sans dépendance : sous-ensemble de JSON Schema 2020-12
 * (type, enum, const, required, properties, additionalProperties, items, minLength, minimum,
 * $ref vers un autre fichier du dossier, formats « date », « date-time » et « heure »).
 *
 * Lancement :
 *   node scripts/validate-json.mjs <schéma> <fichier.json>   un fichier (ex. emploi-du-temps fichier.json)
 *   node scripts/validate-json.mjs --exemples                tous les exemples de docs/samples/
 * Un exemple s'appelle <schéma>.<cas>.json ; ceux de docs/samples/invalides/ doivent être refusés.
 * Code de sortie 1 au premier fichier non conforme.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DOSSIER_SCHEMAS = path.join(RACINE, 'docs', 'schemas');
export const DOSSIER_EXEMPLES = path.join(RACINE, 'docs', 'samples');

/** Vrai si « AAAA-MM-JJ » est un vrai jour du calendrier (pas de 30 février). */
export const dateReelle = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;

const FORMATS = {
  date: (v) => dateReelle(v),
  // ISO 8601 avec fuseau explicite (Z ou ±hh:mm) : un instant sans fuseau est refusé
  'date-time': (v) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(v) && dateReelle(v.slice(0, 10)) && Number(v.slice(11, 13)) < 24 && Number(v.slice(14, 16)) < 60,
  // Heure locale de l'école, sans fuseau : HH:MM ou HH:MM:SS
  heure: (v) => /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(v),
};

const typeDe = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);
const estDuType = (v, t) => typeDe(v) === t || (t === 'number' && typeDe(v) === 'integer');

const charger = (nom) => JSON.parse(fs.readFileSync(path.join(DOSSIER_SCHEMAS, nom.replace(/(\.schema\.json)?$/, '.schema.json')), 'utf8'));

/** Rend la liste des erreurs « chemin : message » (vide si le document est conforme). */
export const valider = (valeur, schema, chemin = '$') => {
  if (schema.$ref) return valider(valeur, charger(schema.$ref), chemin);
  const erreurs = [];
  if (schema.const !== undefined && valeur !== schema.const) return [`${chemin} : doit valoir ${JSON.stringify(schema.const)}`];
  if (schema.enum && !schema.enum.includes(valeur)) return [`${chemin} : « ${valeur} » n'est pas dans ${JSON.stringify(schema.enum)}`];
  if (schema.type) {
    const types = [].concat(schema.type);
    if (!types.some((t) => estDuType(valeur, t))) return [`${chemin} : type ${typeDe(valeur)} reçu, ${types.join(' ou ')} attendu`];
  }
  if (typeof valeur === 'string') {
    if (schema.minLength && valeur.length < schema.minLength) erreurs.push(`${chemin} : texte vide`);
    if (schema.format && !FORMATS[schema.format]?.(valeur)) erreurs.push(`${chemin} : « ${valeur} » n'est pas au format ${schema.format}`);
  }
  if (typeof valeur === 'number' && schema.minimum !== undefined && valeur < schema.minimum) erreurs.push(`${chemin} : ${valeur} < ${schema.minimum}`);
  if (Array.isArray(valeur) && schema.items) valeur.forEach((x, i) => erreurs.push(...valider(x, schema.items, `${chemin}[${i}]`)));
  if (valeur && typeof valeur === 'object' && !Array.isArray(valeur)) {
    for (const cle of schema.required ?? []) if (!(cle in valeur)) erreurs.push(`${chemin}.${cle} : champ obligatoire absent`);
    for (const [cle, v] of Object.entries(valeur)) {
      if (schema.properties?.[cle]) erreurs.push(...valider(v, schema.properties[cle], `${chemin}.${cle}`));
      else if (schema.additionalProperties === false) erreurs.push(`${chemin}.${cle} : champ inconnu`);
    }
  }
  return erreurs;
};

/** Valide un fichier contre le schéma de ce nom ; rend les erreurs (une seule si le JSON est illisible). */
export const validerFichier = (nomSchema, fichier) => {
  let doc;
  try {
    doc = JSON.parse(fs.readFileSync(fichier, 'utf8'));
  } catch (e) {
    return [`JSON illisible : ${e.message}`];
  }
  return valider(doc, charger(nomSchema));
};

const exemples = () => {
  const liste = [];
  for (const [dossier, attendu] of [[DOSSIER_EXEMPLES, true], [path.join(DOSSIER_EXEMPLES, 'invalides'), false]]) {
    if (!fs.existsSync(dossier)) continue;
    for (const f of fs.readdirSync(dossier).filter((n) => n.endsWith('.json'))) liste.push({ fichier: path.join(dossier, f), schema: f.split('.')[0], attendu });
  }
  return liste;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [a, b] = process.argv.slice(2);
  const cas = a === '--exemples' ? exemples() : a && b ? [{ fichier: b, schema: a, attendu: true }] : null;
  if (!cas) {
    console.error('Usage : node scripts/validate-json.mjs <schéma> <fichier.json>  |  --exemples');
    process.exit(2);
  }
  let echec = false;
  for (const { fichier, schema, attendu } of cas) {
    const erreurs = validerFichier(schema, fichier);
    const ok = (erreurs.length === 0) === attendu;
    echec ||= !ok;
    console.log(`${ok ? 'OK    ' : 'ÉCHEC '} ${path.relative(RACINE, fichier)}${attendu ? '' : ' (refus attendu)'}`);
    if (!ok || (attendu && erreurs.length)) erreurs.slice(0, 10).forEach((e) => console.log(`        ${e}`));
  }
  process.exit(echec ? 1 : 0);
}
