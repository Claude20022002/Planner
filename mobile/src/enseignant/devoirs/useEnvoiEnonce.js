// Rôle : choisir l'énoncé d'un devoir et l'envoyer avec sa progression ; « Arrêter » paraît après 10 s, comme le dépôt des supports (RI-35) ; quitter l'écran laisse l'envoi finir. Commun au formulaire et à la fiche du devoir.
import { useCallback, useRef, useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import { surFinDeSession } from '../../api/finSession';
import { effacerCopie, useGardeCopie } from '../../fichiers/copies';
import { joindreEnonce } from './api';

const DELAI_ARRETER_MS = 10_000;

// Les types du serveur pour un devoir : PDF, Word, PowerPoint et images (backend/services/devoirs/fichiers.js).
const TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/png',
  'image/jpeg',
  'image/webp',
];

/** Le fichier choisi `{ uri, nom, type, octets }`, ou null si l'enseignant renonce. */
const choisirEnonce = async () => {
  const choix = await DocumentPicker.getDocumentAsync({ type: TYPES, copyToCacheDirectory: true, multiple: false });
  if (choix.canceled || !choix.assets?.length) return null;
  const a = choix.assets[0];
  return { uri: a.uri, nom: a.name || 'enonce.pdf', type: a.mimeType || 'application/pdf', octets: a.size || 0 };
};

/**
 * `choisir()` rend le fichier choisi ou null ; sa copie part une fois remplacée ou envoyée, ou quand cet écran se ferme.
 * `envoyer(id, fichier)` rend la réponse du serveur ou lève l'erreur ; `pourcent` est null hors envoi.
 * Seuls « Arrêter » et la fin de la session l'arrêtent : fermer l'écran le laisse finir.
 * `pendant(action)` entoure un envoi qui commence avant le fichier (créer le devoir) : la copie attend sa fin.
 */
export default function useEnvoiEnonce() {
  const [pourcent, setPourcent] = useState(null);
  const [peutArreter, setPeutArreter] = useState(false);
  const controle = useRef(null);
  const { garder, pendant } = useGardeCopie();

  const choisir = useCallback(async () => {
    const fichier = await choisirEnonce();
    if (fichier) garder(fichier.uri);
    return fichier;
  }, [garder]);

  const envoyer = useCallback((id, fichier) => pendant(async () => {
    const abort = new AbortController();
    controle.current = abort;
    const nePlusSuivre = surFinDeSession(() => abort.abort());
    setPeutArreter(false);
    const minuteur = setTimeout(() => setPeutArreter(true), DELAI_ARRETER_MS);
    try {
      const reponse = await joindreEnonce({ id, ...fichier, signal: abort.signal, surProgression: setPourcent });
      effacerCopie(fichier.uri);
      return reponse;
    } finally {
      nePlusSuivre();
      clearTimeout(minuteur);
      controle.current = null;
      setPourcent(null);
      setPeutArreter(false);
    }
  }), [pendant]);

  const arreter = peutArreter ? () => controle.current?.abort() : undefined;
  return { choisir, envoyer, pendant, pourcent, arreter };
}
