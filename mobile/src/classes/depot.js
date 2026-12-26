// Rôle : dépôt d'un support dans une section (MOB-23, lot 1 ; refus distingués : MOB-16, lot 3) : fichier avec progression et Arrêter, lien, brouillon, refus du serveur. Reprend renouvelerJetons, 503 et configurationSure.
import { apiPlanner, configurationSure } from '../config';
import { ErreurApi, entetesAuthentifies, planner, renouvelerJetons } from '../api/client';
import { lireFichierLocal } from '../justificatifs/lecture';

const TAILLE_MAX = 20 * 1024 * 1024;

/** Réponse perdue : l'envoi a pu arriver (réseau coupé, délai, 5xx hors 503) ; relire avant un nouvel essai (MOB-16, lot 3). */
export const reponsePerdue = (erreur) => {
  const statut = Number(erreur?.statut ?? erreur?.status);
  return erreur?.code === 'RESEAU' || statut === 0 || (statut >= 500 && statut !== 503);
};

/** `mode` : 'lien' ou 'fichier' ; un 400 dit alors ce qui est à corriger (§ 12 du plan MOB-16). */
export const cleRefusDepot = (erreur, mode) => {
  const statut = Number(erreur?.statut ?? erreur?.status);
  if (statut === 413) return 'app.classes.tropLourd';
  if (statut === 503) return 'app.classes.stockage';
  if (statut === 400 && mode === 'lien') return 'app.classes.lienInvalide';
  if ((statut === 400 || statut === 415) && mode === 'fichier') return 'app.classes.fichierRefuse';
  if (reponsePerdue(erreur)) return 'app.classes.depotNonConfirme';
  return 'app.classes.depotEchec';
};

const abandon = () => {
  const erreur = new Error('arrêté');
  erreur.name = 'AbortError';
  return erreur;
};

const envoyerFormulaire = ({ url, corps, signal, surProgression }) =>
  new Promise((resoudre, rejeter) => {
    if (signal?.aborted) {
      rejeter(abandon());
      return;
    }
    const requete = new XMLHttpRequest();
    const arreter = () => requete.abort();
    requete.upload.addEventListener('progress', ({ loaded, total }) => {
      if (!signal?.aborted && total) surProgression?.(Math.min(100, Math.floor((100 * loaded) / total)));
    });
    requete.onload = () => {
      let donnees = null;
      try {
        donnees = requete.responseText ? JSON.parse(requete.responseText) : null;
      } catch {
        donnees = null;
      }
      resoudre({ statut: requete.status, donnees });
    };
    requete.onerror = requete.ontimeout = () => rejeter(new ErreurApi(0, 'Réseau indisponible', 'RESEAU'));
    requete.onabort = () => rejeter(abandon());
    requete.open('POST', url);
    const entetes = entetesAuthentifies();
    for (const [nom, valeur] of Object.entries(entetes)) requete.setRequestHeader(nom, valeur);
    signal?.addEventListener('abort', arreter);
    surProgression?.(0);
    requete.send(corps);
  });

export class BrouillonNonMasque extends Error {
  constructor(idSupport) {
    super('brouillon');
    this.name = 'BrouillonNonMasque';
    this.id_support = idSupport;
  }
}

const masquerSiBrouillon = async (support, publier) => {
  if (publier !== false || !support?.id_support) return support;
  try {
    return await planner(`/supports-cours/${support.id_support}`, { method: 'PUT', body: { visible: false } });
  } catch {
    throw new BrouillonNonMasque(support.id_support);
  }
};

/** Dépose un fichier dans la section, puis le publie ou le garde en brouillon. */
export const deposerFichier = async ({ idSection, uri, nom, type, octets, publier = true, signal, surProgression }) => {
  if (!configurationSure()) throw new ErreurApi(0, 'Configuration non sécurisée', 'CONFIG_HTTP');
  if (octets > TAILLE_MAX) throw new ErreurApi(413, 'Fichier trop volumineux (20 Mo au plus)');
  const contenu = await lireFichierLocal(uri, octets);
  const corps = new FormData();
  corps.append('file', contenu, nom || 'document.pdf');
  if (nom) corps.append('title', String(nom).replace(/\.[^.]+$/, ''));
  const url = `${apiPlanner()}/sections-cours/${idSection}/fichiers`;
  let { statut, donnees } = await envoyerFormulaire({ url, corps, signal, surProgression });
  if (statut === 401 && (await renouvelerJetons())) {
    ({ statut, donnees } = await envoyerFormulaire({ url, corps, signal, surProgression }));
  }
  if (statut === 503) throw new ErreurApi(503, donnees?.message || 'Stockage indisponible', donnees?.code);
  if (statut < 200 || statut >= 300) throw new ErreurApi(statut, donnees?.message, donnees?.code);
  surProgression?.(100);
  return masquerSiBrouillon(donnees, publier);
};

/** Ajoute un lien dans la section, puis le publie ou le garde en brouillon. */
export const deposerLien = async ({ idSection, titre, url, publier = true }) => {
  const support = await planner(`/sections-cours/${idSection}/liens`, { method: 'POST', body: { titre, url } });
  return masquerSiBrouillon(support, publier);
};
