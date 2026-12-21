// Rôle : coffre local chiffré des appels hors ligne (MOB-08) : une base SQLite par SQLCipher, dont la
// clé vit dans le trousseau de l'appareil ; les noms des étudiants ne sont écrits nulle part ailleurs.
import * as SQLite from 'expo-sqlite';
import { cleDuCoffre } from './appareil';

/**
 * Le chiffrement n'est pas supposé, il est vérifié : sans SQLCipher compilé (`useSQLCipher` du
 * greffon `expo-sqlite`, donc un prebuild), la base serait lisible sur l'appareil et le coffre refuse
 * de s'ouvrir. L'appel en ligne reste alors disponible, et la feuille d'appel aussi.
 */

const NOM = 'iplanner-appels.db';
const HEXA = /^[0-9a-f]{64}$/;

const COLONNES = [
  'compte', 'id', 'appareil', 'repere', 'serveur_le', 'repere_le', 'expire_le', 'session_expire_le', 'jour', 'fuseau',
  'seance', 'attendus', 'choisis', 'etat', 'lot', 'fin', 'code', 'recu_le', 'termine_declare_le', 'provenance', 'cree_le', 'modifie_le',
  'ancre_mur', 'ancre_monotone', 'repere_rompu',
];
const LISTE = COLONNES.join(', ');
const MARQUES = COLONNES.map(() => '?').join(', ');
const SCHEMA = `CREATE TABLE IF NOT EXISTS preparations (${LISTE.replace(/, /g, ' TEXT, ')} TEXT, PRIMARY KEY (compte, id));`;
const MIGRER_RUPTURE = 'ALTER TABLE preparations ADD COLUMN repere_rompu TEXT';

let ouverture = null;
let disponible = false;

/** Vrai quand le coffre est ouvert et réellement chiffré. */
export const coffreDisponible = () => disponible;

const BASE_ILLISIBLE = /file is not a database/i;

const preparerBase = async (base, cle) => {
  const chiffrement = await base.getFirstAsync('PRAGMA cipher_version');
  if (!chiffrement?.cipher_version) {
    await base.closeAsync();
    throw new Error('COFFRE_NON_CHIFFRE');
  }
  // Clé brute de 32 octets : pas de dérivation coûteuse sur un téléphone d'entrée de gamme.
  await base.execAsync(`PRAGMA key = "x'${cle}'"`);
  await base.execAsync(SCHEMA);
  // Base créée avant l'ajout de `repere_rompu` : on ajoute la colonne sans perdre les préparations.
  const colonnes = await base.getAllAsync?.('PRAGMA table_info(preparations)');
  if (Array.isArray(colonnes) && !colonnes.some((c) => c.name === 'repere_rompu')) {
    await base.execAsync(MIGRER_RUPTURE);
  }
};

/**
 * Ouvre la base chiffrée. Si le trousseau a perdu la clé mais que l'ancienne base existe encore
 * (sauvegarde restaurée, nouvel appareil), `PRAGMA key` accepte la nouvelle clé puis la première
 * lecture échoue « file is not a database » : les données sont de toute façon illisibles, on ferme,
 * on efface la base et on la recrée.
 */
const ouvrirBase = async (cle) => {
  const base = await SQLite.openDatabaseAsync(NOM);
  try {
    await preparerBase(base, cle);
    return base;
  } catch (erreur) {
    const message = typeof erreur?.message === 'string' ? erreur.message : String(erreur);
    if (!BASE_ILLISIBLE.test(message)) throw erreur;
    await base.closeAsync().catch(() => {});
    await SQLite.deleteDatabaseAsync(NOM);
    const neuve = await SQLite.openDatabaseAsync(NOM);
    await preparerBase(neuve, cle);
    return neuve;
  }
};

const ouvrir = () => {
  ouverture ??= (async () => {
    const cle = await cleDuCoffre();
    if (!HEXA.test(cle)) throw new Error('CLE_INVALIDE');
    const base = await ouvrirBase(cle);
    disponible = true;
    return base;
  })();
  ouverture.catch(() => {
    ouverture = null;
    disponible = false;
  });
  return ouverture;
};

const json = (valeur) => {
  try {
    return valeur == null ? null : JSON.parse(valeur);
  } catch {
    return null;
  }
};

const versLigne = (brut) =>
  brut
    ? {
        ...brut,
        serveur_le: Number(brut.serveur_le),
        repere_le: Number(brut.repere_le),
        expire_le: Number(brut.expire_le),
        session_expire_le: Number(brut.session_expire_le),
        ancre_mur: brut.ancre_mur == null ? null : Number(brut.ancre_mur),
        ancre_monotone: brut.ancre_monotone == null ? null : Number(brut.ancre_monotone),
        repere_rompu: Boolean(Number(brut.repere_rompu)),
        cree_le: Number(brut.cree_le),
        modifie_le: Number(brut.modifie_le),
        seance: json(brut.seance),
        attendus: json(brut.attendus) ?? [],
        choisis: json(brut.choisis) ?? {},
        lot: json(brut.lot),
        fin: json(brut.fin),
      }
    : null;

/** Toutes les préparations d'un compte, les plus récentes d'abord. */
export const lireToutes = async (compte) => {
  const base = await ouvrir();
  const lignes = await base.getAllAsync('SELECT * FROM preparations WHERE compte = ? ORDER BY cree_le DESC', String(compte));
  return lignes.map(versLigne);
};

export const lire = async (compte, id) => {
  const base = await ouvrir();
  return versLigne(await base.getFirstAsync('SELECT * FROM preparations WHERE compte = ? AND id = ?', String(compte), String(id)));
};

/** Écrit (ou remplace) une préparation ; c'est la seule écriture visible avant le scellement. */
export const ecrire = async (ligne) => {
  const base = await ouvrir();
  const valeurs = COLONNES.map((colonne) => {
    const valeur = ligne[colonne];
    if (colonne === 'repere_rompu') return valeur ? 1 : 0;
    if (['seance', 'attendus', 'choisis', 'lot', 'fin'].includes(colonne)) return valeur == null ? null : JSON.stringify(valeur);
    return valeur == null ? null : valeur;
  });
  await base.runAsync(`INSERT OR REPLACE INTO preparations (${LISTE}) VALUES (${MARQUES})`, valeurs);
};

/** Verrou d'horloge rafraîchi en ligne, avec l'instant client où il a été reçu. */
export const majHorloge = async (compte, id, verrou, ancres = {}) => {
  const base = await ouvrir();
  await base.runAsync(
    'UPDATE preparations SET serveur_le = ?, repere_le = ?, expire_le = ?, session_expire_le = ?, ancre_mur = COALESCE(?, ancre_mur), ancre_monotone = COALESCE(?, ancre_monotone), repere_rompu = 0 WHERE compte = ? AND id = ?',
    Number(verrou.serveur_le), Number(verrou.repere_le), Number(verrou.expire_le), Number(verrou.session_expire_le),
    ancres.ancre_mur ?? null, ancres.ancre_monotone ?? null, String(compte), String(id)
  );
};

export const majChoix = async (compte, id, choisis, rompu) => {
  const base = await ouvrir();
  await base.runAsync(
    'UPDATE preparations SET choisis = ?, repere_rompu = COALESCE(?, repere_rompu), modifie_le = ? WHERE compte = ? AND id = ?',
    JSON.stringify(choisis), rompu ? 1 : null, Date.now(), String(compte), String(id)
  );
};

/** Scelle le brouillon : le lot, son identifiant et son contenu ne changent plus jusqu'à la réponse. */
export const sceller = async (compte, id, lot) => {
  const base = await ouvrir();
  await base.runAsync(
    "UPDATE preparations SET etat = 'attente', lot = ?, fin = ?, code = NULL, modifie_le = ? WHERE compte = ? AND id = ?",
    JSON.stringify(lot), JSON.stringify(lot.fin), Date.now(), String(compte), String(id)
  );
};

/**
 * Résultat d'un envoi. `purger` efface noms, choix, lot et fin (le reçu suffit, un refus de droit les
 * interdit) ; `siAttente` n'écrit que si le lot attend encore, pour qu'un envoi concurrent ne
 * remplace jamais un reçu ou un refus déjà écrit.
 */
export const conclure = async (compte, id, etat, champs = {}, purger = false, siAttente = false) => {
  const base = await ouvrir();
  const vider = purger ? ", attendus = '[]', choisis = '{}', lot = NULL, fin = NULL" : '';
  await base.runAsync(
    `UPDATE preparations SET etat = ?, code = ?, recu_le = ?, termine_declare_le = ?, provenance = ?${vider}, modifie_le = ? WHERE compte = ? AND id = ?${siAttente ? " AND etat = 'attente'" : ''}`,
    etat, champs.code ?? null, champs.recu_le ?? null, champs.termine_declare_le ?? null, champs.provenance ?? null,
    Date.now(), String(compte), String(id)
  );
};

/** Marque le repère comme rompu après un redémarrage, sans toucher au dernier choix. */
export const marquerRompu = async (compte, id) => {
  const base = await ouvrir();
  await base.runAsync('UPDATE preparations SET repere_rompu = 1 WHERE compte = ? AND id = ?', String(compte), String(id));
};

export const supprimer = async (compte, id) => {
  const base = await ouvrir();
  await base.runAsync('DELETE FROM preparations WHERE compte = ? AND id = ?', String(compte), String(id));
};

/** Déconnexion volontaire avec abandon : plus aucun nom sur l'appareil. */
export const purgerCompte = async (compte) => {
  const base = await ouvrir();
  await base.runAsync('DELETE FROM preparations WHERE compte = ?', String(compte));
};

/** Purge des préparations échues (sept jours après le dernier jour d'envoi M-1). */
export const purgerExpirees = async (maintenant = Date.now()) => {
  const base = await ouvrir();
  await base.runAsync('DELETE FROM preparations WHERE expire_le <= ?', Number(maintenant));
};
