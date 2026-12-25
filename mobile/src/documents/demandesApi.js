// Rôle : lectures et envois des demandes de documents, via Planner. Aucun geste de la scolarité.
import { entetesAuthentifies, ErreurApi, planner, renouvelerJetons } from '../api/client';
import { dossierApercu } from '../apercu/dossier';
import { apiPlanner, configurationSure } from '../config';
import { corpsCreation, idDemande, octetsDocument } from './demandes';
import { telecharger } from './fichiers';

export const listerDemandes = () => planner('/demandes-documents');

export const lireCatalogueEnseignant = () => planner('/demandes-documents/catalogue/enseignant');

export const envoyerDemande = async (champs) => {
  const body = corpsCreation(champs);
  if (!body) throw new ErreurApi(400, '', 'DEMANDE_INVALIDE');
  return planner('/demandes-documents', { method: 'POST', body });
};

export const envoyerDemandeEnseignant = async (corps) => {
  if (!corps) throw new ErreurApi(400, '', 'DEMANDE_INVALIDE');
  return planner('/demandes-documents', { method: 'POST', body: corps });
};

export const lireDemande = (id) => planner(`/demandes-documents/${encodeURIComponent(id)}`);

export const retirerDemande = (id) => planner(`/demandes-documents/${encodeURIComponent(id)}/retirer`, { method: 'POST' });

export const lireDocumentDelivre = (id) => planner(`/documents/${encodeURIComponent(id)}`);

/** Une demande prête livre son PDF par le moteur de reprise commun, dans le cache du compte courant. */
export const telechargerPdfDemande = (demande, surProgression) => {
  const id = idDemande(demande?.id);
  const taille = octetsDocument(demande?.fichier);
  if (!id || demande.etat !== 'prete' || demande.mode_delivrance !== 'fichier' || !taille || !configurationSure()) {
    throw new Error('fichier');
  }
  const dossier = dossierApercu();
  const origineApi = apiPlanner();
  const doc = {
    id: `demande-${id}-${Date.parse(demande.modifie_le) || 0}`,
    file_size: taille,
    mime_type: 'application/pdf',
    dossier: () => dossier,
  };
  return telecharger(doc, async () => `${origineApi}/demandes-documents/${id}/fichier`, surProgression, {
    entetes: () => apiPlanner() === origineApi ? entetesAuthentifies() : {},
    siPlage: true,
    renouveler: () => apiPlanner() === origineApi && renouvelerJetons(),
  });
};
