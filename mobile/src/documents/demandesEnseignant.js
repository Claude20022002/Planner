// Rôle : règles des demandes de documents de l’enseignant sur le téléphone (MOB-23, lot 7a).
import { aujourdhui, dansJours } from '../../../shared/dates.js';
import { CODES_CATALOGUE_ENSEIGNANT } from '../../../shared/catalogueDemandes.js';
import { langueDe } from './demandes';

export const CODES_ENSEIGNANT = CODES_CATALOGUE_ENSEIGNANT;
export const TEXTE_LIBRE_MAX = 300;
export const PERIODE_JOURS_MAX = 366;
export const CLE_LISTE_ENSEIGNANT = 'demandes-documents-enseignant';
export const cleDemandeEnseignant = (id) => `demande-document-enseignant-${id}`;

const FORME_DATE = /^\d{4}-\d{2}-\d{2}$/;

const TEXTES = {
  fr: {
    titre: 'Mes documents',
    aide: 'Attestation de travail et demande libre',
    vide: 'Aucune demande. Une attestation de travail, un autre document ? Demandez-le ici.',
    demander: 'Demander un document',
    nouvelle: 'Nouvelle demande',
    attestation: 'Attestation de travail',
    libre: 'Demande libre',
    debut: 'Début de la période',
    fin: 'Fin de la période',
    texte: 'Décrivez le document demandé',
    texteAide: 'De 1 à 300 caractères.',
    datesAide: 'Deux dates, jusqu’à la veille, sur 366 jours au plus.',
    choisirAvant: 'Choisissez d’abord un document.',
    datesRefusees: 'Indiquez deux dates valides, jusqu’à la veille, sur 366 jours au plus.',
    texteRefuse: 'Écrivez votre demande en 300 caractères au plus.',
    creationFermee: 'Les nouveaux dépôts sont fermés. Vous pouvez encore suivre vos demandes.',
    envoyer: 'Envoyer la demande',
    arrivee: 'Votre demande est envoyée.',
    imprimer: 'Imprimer',
    imprimerHorsLigne: 'Pas de connexion. Reconnectez-vous pour ouvrir la page d’impression.',
    revoque: 'Ce document a été révoqué. Il ne s’imprime plus.',
    periode: (debut, fin) => `Période du ${debut} au ${fin}`,
  },
  en: {
    titre: 'My documents',
    aide: 'Employment letter and free request',
    vide: 'No request yet. An employment letter, another document? Ask for it here.',
    demander: 'Request a document',
    nouvelle: 'New request',
    attestation: 'Employment letter',
    libre: 'Free request',
    debut: 'Period start',
    fin: 'Period end',
    texte: 'Describe the document you need',
    texteAide: 'From 1 to 300 characters.',
    datesAide: 'Two dates, up to yesterday, covering 366 days at most.',
    choisirAvant: 'Choose a document first.',
    datesRefusees: 'Enter two valid dates, up to yesterday, covering 366 days at most.',
    texteRefuse: 'Write your request in 300 characters at most.',
    creationFermee: 'New requests are closed. You can still follow the ones you already sent.',
    envoyer: 'Send the request',
    arrivee: 'Your request has been sent.',
    imprimer: 'Print',
    imprimerHorsLigne: 'No connection. Reconnect to open the print page.',
    revoque: 'This document has been revoked. It can no longer be printed.',
    periode: (debut, fin) => `Period from ${debut} to ${fin}`,
  },
  ar: {
    titre: 'وثائقي',
    aide: 'شهادة عمل وطلب حر',
    vide: 'لا يوجد طلب بعد. شهادة عمل أو وثيقة أخرى؟ اطلبها هنا.',
    demander: 'طلب وثيقة',
    nouvelle: 'طلب جديد',
    attestation: 'شهادة عمل',
    libre: 'طلب حر',
    debut: 'بداية الفترة',
    fin: 'نهاية الفترة',
    texte: 'صف الوثيقة المطلوبة',
    texteAide: 'من حرف واحد إلى 300 حرف.',
    datesAide: 'تاريخان، حتى أمس، على مدى 366 يومًا كحد أقصى.',
    choisirAvant: 'اختر وثيقة أولًا.',
    datesRefusees: 'أدخل تاريخين صالحين، حتى أمس، على مدى 366 يومًا كحد أقصى.',
    texteRefuse: 'اكتب طلبك في 300 حرف كحد أقصى.',
    creationFermee: 'إيداع الطلبات الجديدة مغلق. يمكنك متابعة طلباتك الحالية.',
    envoyer: 'إرسال الطلب',
    arrivee: 'تم إرسال طلبك.',
    imprimer: 'طباعة',
    imprimerHorsLigne: 'لا يوجد اتصال. أعد الاتصال لفتح صفحة الطباعة.',
    revoque: 'أُلغيت هذه الوثيقة. لم يعد يمكن طباعتها.',
    periode: (debut, fin) => `الفترة من ${debut} إلى ${fin}`,
  },
};

export const textesEnseignant = (langue) => TEXTES[langueDe(langue)] ?? TEXTES.fr;

export const titreDemandeEnseignant = (demande, langue, repli) => {
  const tx = textesEnseignant(langue);
  if (demande?.code_catalogue === 'attestation_travail') return tx.attestation;
  if (demande?.code_catalogue === 'demande_libre') return tx.libre;
  return demande?.titre || repli;
};

const jourUtc = (valeur) => {
  if (!FORME_DATE.test(String(valeur ?? ''))) return null;
  const instant = Date.parse(`${valeur}T12:00:00Z`);
  return Number.isNaN(instant) ? null : instant;
};

export const joursInclusifs = (debut, fin) => {
  const a = jourUtc(debut);
  const b = jourUtc(fin);
  if (a == null || b == null) return null;
  return Math.round((b - a) / 86400000) + 1;
};

export const periodeRefusee = (debut, fin, maintenant) => {
  if (!jourUtc(debut) || !jourUtc(fin)) return 'dates';
  if (debut > fin) return 'ordre';
  const veille = dansJours(-1, maintenant);
  if (fin > veille || debut > veille) return 'veille';
  const jours = joursInclusifs(debut, fin);
  if (jours == null || jours > PERIODE_JOURS_MAX) return 'duree';
  return null;
};

export const texteLibreRefuse = (texte) => {
  const propre = String(texte ?? '').trim();
  if (!propre) return 'vide';
  if (propre.length > TEXTE_LIBRE_MAX) return 'tropLong';
  return null;
};

export const nouvelleReference = () => {
  const crypto = globalThis.crypto;
  if (crypto?.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 3) | 8).toString(16);
  });
};

export const corpsDepotEnseignant = ({ code, debut, fin, texte, reference, maintenant } = {}) => {
  if (!reference) return null;
  if (code === 'attestation_travail') {
    if (periodeRefusee(debut, fin, maintenant)) return null;
    return { code_catalogue: code, periode_debut: debut, periode_fin: fin, reference_creation: reference };
  }
  if (code === 'demande_libre') {
    if (texteLibreRefuse(texte)) return null;
    return { code_catalogue: code, texte: String(texte).trim(), reference_creation: reference };
  }
  return null;
};

export const depotOuvert = (catalogue) => catalogue?.creation_active !== false;

export const documentRevoque = (document) => document?.statut === 'revoque' || document?.statut_document === 'revoque';

/** Cache du dossier enseignant : état et frise, sans motif ni texte libre. */
export const cacheDossierEnseignant = (demande) => {
  if (!demande) return null;
  return {
    id: demande.id,
    etat: demande.etat,
    cree_le: demande.cree_le,
    code_catalogue: demande.code_catalogue,
    periode_debut: demande.periode_debut ?? null,
    periode_fin: demande.periode_fin ?? null,
    mode_delivrance: demande.mode_delivrance ?? null,
    id_document: demande.id_document ?? null,
    statut_document: demande.statut_document ?? null,
    pret_guichet_le: demande.pret_guichet_le ?? null,
    fichier: demande.fichier ? { nom: demande.fichier.nom, taille: demande.fichier.taille, type_mime: demande.fichier.type_mime } : null,
    etapes: (demande.etapes || []).map((etape) => ({ etat: etape.etat, le: etape.le })),
  };
};

export const cacheListeEnseignant = (liste) => (Array.isArray(liste) ? liste.map(cacheDossierEnseignant) : []);

export const adresseImpression = (origine, idDocument) => {
  if (!origine || !idDocument) return null;
  return `${String(origine).replace(/\/+$/, '')}/documents/${encodeURIComponent(idDocument)}/imprimer`;
};

export const aujourdhuiEcole = (maintenant) => aujourdhui(maintenant);
