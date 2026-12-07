#!/usr/bin/env node
/**
 * Découverte d'une instance Odoo, en LECTURE SEULE (étude MOB-ODOO) : version, modules installés,
 * modèles qui ressemblent à des séances, des classes ou des salles, et leurs champs. Sert à écrire
 * le vrai mapping de docs/odoo-mapping.md à partir de ce qui existe chez l'école, sans rien supposer.
 *
 * Accès par l'API JSON-RPC externe d'Odoo (/jsonrpc : services « common » et « object »). Seules les
 * méthodes de lecture de LECTURE_SEULE sont permises : le script ne peut ni créer, ni modifier, ni supprimer.
 * Identifiants uniquement par variables d'environnement, jamais en argument ni écrits dans un fichier :
 *   ODOO_URL=https://… ODOO_DB=… ODOO_LOGIN=… ODOO_CLE_API=…   (clé d'API d'un compte en lecture seule)
 *
 * Lancement : node scripts/odoo-decouvrir.mjs [--modele op.session ...] [--echantillon 2] [--sortie rapport.json]
 *   Sans --modele : modules, version et modèles candidats. Avec : champs et nombre d'enregistrements du modèle.
 *   --echantillon N : affiche N enregistrements À L'ÉCRAN seulement (peuvent contenir des données personnelles).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LECTURE_SEULE = new Set(['version', 'authenticate', 'search_read', 'fields_get', 'search_count']);
const MOTS_CANDIDATS = ['calendar', 'session', 'timetable', 'classroom', 'course', 'batch', 'subject', 'faculty', 'student', 'exam', 'holiday', 'leave'];

/** Client JSON-RPC ; `appel` est injectable pour les tests. */
export const creerClient = ({ url, db, login, cle }, appel = fetch) => {
  const rpc = async (service, method, args) => {
    if (!LECTURE_SEULE.has(method) && !(service === 'object' && method === 'execute_kw')) throw new Error(`Méthode refusée : ${method}`);
    const r = await appel(`${url.replace(/\/$/, '')}/jsonrpc`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', method: 'call', params: { service, method, args }, id: 1 }) });
    const corps = await r.json();
    if (corps.error) throw new Error(corps.error.data?.message || corps.error.message || 'Erreur Odoo');
    return corps.result;
  };
  let uid = null;
  return {
    version: () => rpc('common', 'version', []),
    connecter: async () => {
      uid = await rpc('common', 'authenticate', [db, login, cle, {}]);
      if (!uid) throw new Error('Connexion refusée (base, identifiant ou clé incorrects)');
      return uid;
    },
    /** Appel de lecture d'un modèle : seules les méthodes de LECTURE_SEULE passent. */
    lire: (modele, methode, args = [], options = {}) => {
      if (!LECTURE_SEULE.has(methode)) throw new Error(`Méthode refusée : ${methode}`);
      return rpc('object', 'execute_kw', [db, uid, cle, modele, methode, args, options]);
    },
  };
};

const sansErreur = async (f, repli) => { try { return await f(); } catch (e) { return { erreur: e.message, ...(repli ?? {}) }; } };

/** Rapport de découverte (sans enregistrement personnel). */
export const decouvrir = async (client, { modeles = [], echantillon = 0 } = {}) => {
  const rapport = { version: await client.version() };
  await client.connecter();
  rapport.modulesInstalles = await sansErreur(async () => (await client.lire('ir.module.module', 'search_read', [[['state', '=', 'installed']]], { fields: ['name', 'shortdesc'], order: 'name' })).map((m) => `${m.name} (${m.shortdesc})`));
  if (!modeles.length) {
    const filtre = [...Array(MOTS_CANDIDATS.length - 1).fill('|'), ...MOTS_CANDIDATS.map((m) => ['model', 'ilike', m])];
    rapport.modelesCandidats = await sansErreur(async () => (await client.lire('ir.model', 'search_read', [filtre], { fields: ['model', 'name'], order: 'model' })).map((m) => `${m.model} (${m.name})`));
    return rapport;
  }
  rapport.modeles = {};
  for (const modele of modeles) {
    const champs = await sansErreur(() => client.lire(modele, 'fields_get', [], { attributes: ['string', 'type', 'required', 'relation'] }));
    const nombre = await sansErreur(() => client.lire(modele, 'search_count', [[]]));
    rapport.modeles[modele] = { enregistrements: nombre, champs };
    if (echantillon > 0) rapport.modeles[modele].echantillon = await sansErreur(() => client.lire(modele, 'search_read', [[]], { limit: echantillon }));
  }
  return rapport;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const toutes = (nom) => args.flatMap((a, i) => (a === nom ? [args[i + 1]] : []));
  const { ODOO_URL: url, ODOO_DB: db, ODOO_LOGIN: login, ODOO_CLE_API: cle } = process.env;
  if (!url || !db || !login || !cle) {
    console.error('Variables manquantes : ODOO_URL, ODOO_DB, ODOO_LOGIN, ODOO_CLE_API (voir l\'en-tête du script).');
    process.exit(2);
  }
  const echantillon = Number(toutes('--echantillon')[0] ?? 0);
  decouvrir(creerClient({ url, db, login, cle }), { modeles: toutes('--modele'), echantillon })
    .then((rapport) => {
      const sortie = toutes('--sortie')[0];
      const texte = JSON.stringify(rapport, null, 2);
      if (sortie) fs.writeFileSync(sortie, texte);
      else console.log(texte);
      if (echantillon) console.error('Attention : l\'échantillon peut contenir des données personnelles. Ne pas le commiter ni l\'envoyer.');
    })
    .catch((e) => { console.error(`Échec : ${e.message}`); process.exit(1); });
}
