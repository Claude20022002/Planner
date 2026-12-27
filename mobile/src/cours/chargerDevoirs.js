// Rôle : lecture de mes devoirs avec fichier, tous cours réunis, et leur copie sur le téléphone (COU-16) : une seule copie sert à « Mes cours », à un cours et à « À faire ».
import { DEVOIRS_FICHIER_ACTIFS } from '../../../shared/fonctions.js';
import { chargerDevoirsFichier } from '../api/donnees';
import { ErreurApi } from '../api/client';
import { ecrireCache, lireCache, oublierCache } from '../cache';
import { alleger } from './devoirsCours';

const CLE_DEVOIRS = 'cours.devoirs';

/** Échec du réseau : la copie s'affiche avec son heure */
export const horsLigne = (erreur) => erreur instanceof ErreurApi && erreur.code === 'RESEAU';

/** L'école a fermé la fonction, ou ne me l'ouvre pas : la partie est absente, sans message d'échec */
export const estFermee = (erreur) => [403, 404, 503].includes(erreur?.statut);

const ETEINTS = { actif: false, devoirs: [], echec: false, horsLigne: false };

/**
 * { actif, devoirs, misAJour, echec, horsLigne }, sans jamais rejeter. `actif` faux : devoirs éteints.
 * `echec` : la lecture a échoué, `devoirs` vient de la copie, ou vaut null si rien n'a jamais été lu.
 */
export const lireMesDevoirs = async (maintenant = new Date()) => {
  if (!DEVOIRS_FICHIER_ACTIFS) return ETEINTS;
  try {
    const devoirs = (await chargerDevoirsFichier()).map(alleger);
    await ecrireCache(CLE_DEVOIRS, devoirs, maintenant);
    return { actif: true, devoirs, misAJour: maintenant.toISOString(), echec: false, horsLigne: false };
  } catch (erreur) {
    if (estFermee(erreur)) {
      await oublierCache(CLE_DEVOIRS);
      return ETEINTS;
    }
    return { ...(await lireDevoirsEnCache() ?? { actif: true, devoirs: null, misAJour: null }), echec: true, horsLigne: horsLigne(erreur) };
  }
};

/** La dernière copie, ou null */
export const lireDevoirsEnCache = async () => {
  const copie = DEVOIRS_FICHIER_ACTIFS ? await lireCache(CLE_DEVOIRS) : null;
  return copie ? { actif: true, devoirs: copie.donnees, misAJour: copie.le, echec: false, horsLigne: false } : null;
};
