// Rôle : lectures et envois des demandes de documents, via Planner. Aucun geste de la scolarité.
import { planner } from '../api/client';
import { corpsCreation } from './demandes';

export const listerDemandes = () => planner('/demandes-documents');

export const listerModelesDemandables = () => planner('/demandes-documents/modeles');

export const envoyerDemande = (champs) => planner('/demandes-documents', { method: 'POST', body: corpsCreation(champs) });

export const lireDemande = (id) => planner(`/demandes-documents/${encodeURIComponent(id)}`);

export const retirerDemande = (id) => planner(`/demandes-documents/${encodeURIComponent(id)}/retirer`, { method: 'POST' });

export const lireDocumentDelivre = (id) => planner(`/documents/${encodeURIComponent(id)}`);
