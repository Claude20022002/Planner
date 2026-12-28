// Rôle : règles d'affichage des demandes de documents (DOC-03, lot M4). L'étudiant ne parle qu'à ses routes.
import {
  CATALOGUE_DEMANDES, CODES_CATALOGUE, LIBELLE_DEMANDE_MAX, MESSAGES_DELIVRANCE, MOTIF_FRAIS, TEXTE_FRAIS,
} from '../../../shared/catalogueDemandes.js';
import { ETATS_DEMANDE } from '../../../shared/documents.js';

export { LIBELLE_DEMANDE_MAX };
export const AUTRE_DOCUMENT = 'autre';

const LIBELLES_CATALOGUE = {
  fr: CATALOGUE_DEMANDES,
  en: {
    convention_stage: 'Internship agreement',
    attestation_inscription: 'Certificate of registration',
    attestation_scolarite: 'Certificate of enrolment',
    homologation: 'Accreditation',
    bulletin: 'Report card',
    attestation_reussite: 'Certificate of achievement',
  },
  ar: {
    convention_stage: 'اتفاقية التدريب',
    attestation_inscription: 'شهادة التسجيل',
    attestation_scolarite: 'شهادة مدرسية',
    homologation: 'المصادقة',
    bulletin: 'كشف الدرجات',
    attestation_reussite: 'شهادة النجاح',
  },
};

const TEXTES_CATALOGUE = {
  fr: {
    autre: 'Autre document',
    nom: 'Nom du document',
    nomRequis: 'Saisissez le nom du document demandé.',
    telecharger: 'Télécharger le PDF',
    telechargerHorsLigne: 'Pas de connexion. Reconnectez-vous pour télécharger le PDF.',
    creerHorsLigne: 'Pas de connexion. Reconnectez-vous pour demander un document.',
    disponibleDepuis: (date) => `Disponible au guichet depuis le ${date}`,
    delivrance: MESSAGES_DELIVRANCE,
    frais: TEXTE_FRAIS,
  },
  en: {
    autre: 'Other document',
    nom: 'Document name',
    nomRequis: 'Enter the name of the document you are requesting.',
    telecharger: 'Download the PDF',
    telechargerHorsLigne: 'No connection. Reconnect to download the PDF.',
    creerHorsLigne: 'No connection. Reconnect to request a document.',
    disponibleDepuis: (date) => `Available for collection since ${date}`,
    delivrance: {
      fichier: 'Document uploaded by the school. It has no verification code.',
      guichet: 'Ready to collect at the registrar’s office. It has no verification code.',
    },
    frais: 'Please settle your tuition fees with the finance office.',
  },
  ar: {
    autre: 'وثيقة أخرى',
    nom: 'اسم الوثيقة',
    nomRequis: 'أدخل اسم الوثيقة المطلوبة.',
    telecharger: 'تنزيل ملف PDF',
    telechargerHorsLigne: 'لا يوجد اتصال. أعد الاتصال لتنزيل الملف.',
    creerHorsLigne: 'لا يوجد اتصال. أعد الاتصال لطلب وثيقة.',
    disponibleDepuis: (date) => `متاح للاستلام منذ ${date}`,
    delivrance: {
      fichier: 'أودعت المؤسسة هذه الوثيقة. لا تتضمن رمز تحقق.',
      guichet: 'الوثيقة جاهزة للاستلام من مكتب شؤون الطلاب. لا تتضمن رمز تحقق.',
    },
    frais: 'يرجى تسوية الرسوم الدراسية لدى الشؤون المالية.',
  },
};

export const ETATS = ['envoyee', 'en_cours', 'bloquee', 'prete', 'refusee', 'retiree'];
const OUVERTES = new Set(['envoyee', 'en_cours', 'bloquee']);
const MOTIF = new Set(['bloquee', 'refusee']);
const RETRAIT = new Set(['envoyee', 'bloquee']);
/** Parcours DOC-03, tiré des états communs : envoyée, en cours, prête. */
export const PARCOURS_DEMANDE = ETATS_DEMANDE.filter((etat) => etat === 'envoyee' || etat === 'en_cours' || etat === 'prete');

export const CLE_LISTE = 'demandes-documents';
export const cleDemande = (id) => `demande-document-${id}`;

export const HAUTEUR_DOIGT = 48;
const LARGEUR_ETROITE = 360;
const TEXTE_GRAND = 2;

const CLES_ERREUR = {
  DEMANDE_EN_DOUBLE: 'doublon',
  DEMANDES_TROP_NOMBREUSES: 'trop',
  MODELE_NON_DEMANDABLE: 'modele',
  DEMANDE_INVALIDE: 'invalide',
  COMPTE_ANONYMISE: 'anonymise',
  ETAT_INCOMPATIBLE: 'incompatible',
  RESEAU: 'horsLigne',
};

const TEXTES = {
  fr: {
    scolarite: 'Scolarité',
    titre: 'Mes documents',
    aide: 'Certificats et attestations à demander',
    vide: 'Aucune demande. Un certificat, une attestation ? Demandez-le ici.',
    demander: 'Demander un document',
    nouvelle: 'Nouvelle demande',
    suivi: 'Suivi',
    cours: 'En cours',
    prets: 'Documents prêts',
    terminees: 'Terminées',
    choix: 'Document',
    usage: 'Usage (facultatif)',
    usageAide: 'Par exemple : stage, visa.',
    choisirAvant: 'Choisissez d’abord un document.',
    envoyer: 'Envoyer la demande',
    arrivee: 'Votre demande est envoyée.',
    retirer: 'Retirer la demande',
    retirerQuoi: (nom) => `Retirer « ${nom} » ?`,
    retirerSuite: 'L’école ne traitera plus cette demande. Pour l’obtenir, il faudra en envoyer une nouvelle.',
    ouvrir: 'Ouvrir',
    aFaire: 'Ce qu’il faut faire',
    code: 'Code',
    documentAbsent: 'Le document n’a pas pu être lu.',
    introuvable: 'Cette demande est introuvable.',
    erreur: 'La demande n’a pas abouti. Réessayez.',
    doublon: 'Une demande de ce document est déjà en cours.',
    trop: 'Vous avez déjà cinq demandes en cours. Attendez qu’une soit prête pour en faire une autre.',
    modele: 'Ce document ne se demande pas en ligne.',
    invalide: 'La demande n’a pas été acceptée : une information manque ou n’est pas valide. Vérifiez-la, puis réessayez.',
    anonymise: 'Ce compte ne peut plus faire de demande. Adressez-vous à la scolarité.',
    incompatible: 'Ce retrait n’est plus possible.',
    horsLigne: 'Pas de connexion. La demande ne part pas.',
    retraitHorsLigne: 'Pas de connexion. Le retrait ne part pas.',
    copie: 'Pas de connexion. Dernière lecture gardée sur ce téléphone.',
    etats: {
      envoyee: 'Envoyée',
      en_cours: 'En cours',
      bloquee: 'Bloquée',
      prete: 'Prête',
      refusee: 'Refusée',
      retiree: 'Retirée',
    },
    motifs: {
      situation_administrative: 'Situation administrative',
      situation_financiere: 'Situation financière',
      piece_manquante: 'Document manquant',
      autre: 'Autre',
    },
    delivre: (date) => `Délivré le ${date}`,
    copieA: (heure) => `Pas de connexion. Dernière lecture à ${heure}.`,
    carte: 'Demande en cours',
    etapeSur: (n, total, libelle) => `Étape ${n} sur ${total} : ${libelle}`,
  },
  en: {
    scolarite: 'Registrar’s office',
    titre: 'My documents',
    aide: 'Certificates and letters you can request',
    vide: 'No request yet. A certificate, a letter? Ask for it here.',
    demander: 'Request a document',
    nouvelle: 'New request',
    suivi: 'Request',
    cours: 'In progress',
    prets: 'Ready documents',
    terminees: 'Closed',
    choix: 'Document',
    usage: 'Purpose (optional)',
    usageAide: 'For example: internship, visa.',
    choisirAvant: 'Choose a document first.',
    envoyer: 'Send the request',
    arrivee: 'Your request has been sent.',
    retirer: 'Withdraw the request',
    retirerQuoi: (nom) => `Withdraw “${nom}”?`,
    retirerSuite: 'The school will stop processing this request. To get it, you will have to send a new one.',
    ouvrir: 'Open',
    aFaire: 'What to do',
    code: 'Code',
    documentAbsent: 'The document could not be read.',
    introuvable: 'This request cannot be found.',
    erreur: 'The request did not go through. Try again.',
    doublon: 'A request for this document is already open.',
    trop: 'You already have five open requests. Wait until one is ready before making another.',
    modele: 'This document cannot be requested online.',
    invalide: 'The request wasn’t accepted: some information is missing or not valid. Check it, then try again.',
    anonymise: 'This account can no longer make requests. Contact the registrar’s office.',
    incompatible: 'This request can no longer be withdrawn.',
    horsLigne: 'No connection. The request is not sent.',
    retraitHorsLigne: 'No connection. The withdrawal is not sent.',
    copie: 'No connection. Last copy kept on this phone.',
    etats: {
      envoyee: 'Sent',
      en_cours: 'In progress',
      bloquee: 'Blocked',
      prete: 'Ready',
      refusee: 'Refused',
      retiree: 'Withdrawn',
    },
    motifs: {
      situation_administrative: 'Administrative situation',
      situation_financiere: 'Financial situation',
      piece_manquante: 'Missing document',
      autre: 'Other',
    },
    delivre: (date) => `Issued on ${date}`,
    copieA: (heure) => `No connection. Last copy at ${heure}.`,
    carte: 'Request in progress',
    etapeSur: (n, total, libelle) => `Step ${n} of ${total}: ${libelle}`,
  },
};

export const langueDe = (langue) => {
  const code = String(langue || '').split('-')[0];
  return code === 'en' || code === 'ar' ? code : 'fr';
};

export const textesDemandes = (langue) => {
  const code = langueDe(langue);
  return { ...(TEXTES[code] ?? TEXTES.fr), ...TEXTES_CATALOGUE[code] };
};

export const choixCatalogue = (langue) => [
  ...CODES_CATALOGUE.map((code) => ({ code, titre: LIBELLES_CATALOGUE[langueDe(langue)][code] })),
  { code: AUTRE_DOCUMENT, titre: textesDemandes(langue).autre },
];

export const titreDemande = (demande, langue, repli) => (
  (CODES_CATALOGUE.includes(demande?.code_catalogue) && LIBELLES_CATALOGUE[langueDe(langue)][demande.code_catalogue])
  || demande?.libelle || demande?.titre || demande?.modele?.titre || repli
);

/** À 320 px ou quand le texte est à 200 %, la pastille passe sous le titre. Le bouton reste à hauteur de doigt. */
export const dispositionDemande = (largeur, fontScale) => ({
  empile: (Number(largeur) || 0) <= LARGEUR_ETROITE || (Number(fontScale) || 1) >= TEXTE_GRAND,
  hauteurBouton: HAUTEUR_DOIGT,
});

export const reseauCoupe = (etat) => etat?.isConnected === false || etat?.isInternetReachable === false;

export const idDemande = (valeur) => {
  const id = Array.isArray(valeur) ? valeur[0] : valeur;
  return /^\d{1,10}$/.test(String(id ?? '')) ? String(id) : '';
};

export const demandesDe = (reponse) => (Array.isArray(reponse?.data) ? reponse.data : []);

/** Le corps porte un seul choix et l'usage facultatif. Le chemin historique accepte encore un modèle. */
export const corpsCreation = ({ idModele, codeCatalogue, libelle, usage } = {}) => {
  let corps;
  if (codeCatalogue === AUTRE_DOCUMENT) {
    const nom = String(libelle ?? '').trim();
    if (!nom || nom.length > LIBELLE_DEMANDE_MAX) return null;
    corps = { libelle: nom };
  } else if (CODES_CATALOGUE.includes(codeCatalogue)) {
    corps = { code_catalogue: codeCatalogue };
  } else if (codeCatalogue == null && Number.isInteger(Number(idModele)) && Number(idModele) > 0) {
    corps = { id_modele: Number(idModele) };
  } else {
    return null;
  }
  const texte = String(usage ?? '').replace(/\s+/g, ' ').trim().slice(0, 300);
  if (texte) corps.usage = texte;
  return corps;
};

export const cleErreur = (erreur) => CLES_ERREUR[erreur?.code] || 'erreur';

export const retraitPermis = (etat) => RETRAIT.has(etat);

export const rangerDemandes = (liste) => {
  const demandes = Array.isArray(liste) ? liste : [];
  return {
    cours: demandes.filter((demande) => OUVERTES.has(demande.etat)),
    prets: demandes.filter((demande) => demande.etat === 'prete'),
    terminees: demandes.filter((demande) => demande.etat === 'refusee' || demande.etat === 'retiree'),
  };
};

/** Libellé et texte, seulement pour une demande bloquée ou refusée. */
export const motifDe = (langue, etat, source) => {
  if (!MOTIF.has(etat)) return null;
  const tx = textesDemandes(langue);
  if (source?.motif_code === MOTIF_FRAIS) return etat === 'bloquee' ? { libelle: '', texte: tx.frais } : null;
  const libelle = tx.motifs[source?.motif_code] || (!String(langue || '').startsWith('en') ? source?.motif_libelle : '') || '';
  const texte = String(source?.motif_texte ?? '').trim();
  if (!libelle && !texte) return null;
  return { libelle, texte };
};

/** Octets d'un document délivré, ou null. Sans ce nombre, aucun lien de fichier. */
export const octetsDocument = (document) => {
  const n = Number(document?.taille ?? document?.file_size ?? document?.fichier?.taille);
  return Number.isFinite(n) && n > 0 ? n : null;
};

export const classeEtat = (etat) => ({ bloquee: 'text-reporte', refusee: 'text-annule', prete: 'text-en-cours' }[etat] || 'text-lettre');
