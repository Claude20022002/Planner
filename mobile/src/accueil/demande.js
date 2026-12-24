// Rôle : lecture de la demande montrée sur l’accueil (A5). Cache hors réseau ; 404 sans code = carte absente.
import { ecrireCache, lireCache } from '../cache';
import { CLE_LISTE, demandesDe } from '../documents/demandes';
import { listerDemandes } from '../documents/demandesApi';
import { fonctionFermee } from '../justificatifs/regles';

const CARTE = new Set(['envoyee', 'en_cours', 'bloquee', 'prete']);
const horsLigne = (erreur) => erreur?.code === 'RESEAU' || Number(erreur?.statut) === 0;
const quand = (demande) => Date.parse(demande?.modifie_le || demande?.cree_le || '') || 0;

/** Demande de la carte : une prête d’abord, sinon la plus récemment modifiée. Close : nulle. */
export const demandeAccueil = (liste) => {
  const vues = (Array.isArray(liste) ? liste : []).filter((demande) => CARTE.has(demande?.etat));
  if (!vues.length) return null;
  const pretes = vues.filter((demande) => demande.etat === 'prete');
  return (pretes.length ? pretes : vues).reduce((a, b) => (quand(b) >= quand(a) ? b : a));
};

/** `{ demande, heure, fermee }` : `demande` nulle s’il n’y a rien à montrer. */
export const lireDemandeAccueil = async () => {
  try {
    const demandes = demandesDe(await listerDemandes());
    await ecrireCache(CLE_LISTE, demandes);
    return { demande: demandeAccueil(demandes), heure: '', fermee: false };
  } catch (erreur) {
    if (fonctionFermee(erreur)) return { demande: null, heure: '', fermee: true };
    if (horsLigne(erreur)) {
      const cache = await lireCache(CLE_LISTE);
      const demandes = Array.isArray(cache?.donnees) ? cache.donnees : [];
      return { demande: demandeAccueil(demandes), heure: cache?.le || '', fermee: false };
    }
    return { demande: null, heure: '', fermee: false };
  }
};
