// Rôle : les lignes d'un devoir et d'un support, les mêmes dans le Flux, dans « Travaux et devoirs » et dans « À faire » (COU-16) ; et l'échec d'ouverture d'un support, écrit sous sa ligne.
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import FileText from 'lucide-react-native/icons/file-text';
import Link from 'lucide-react-native/icons/link';
import Video from 'lucide-react-native/icons/video';
import { dejaTelecharge, formatDe, formatTaille } from '../documents/fichiers';
import EtatLecture from '../ui/EtatLecture';
import { direDevoir } from './devoirsCours';
import { typeSupport } from './donneesCours';
import LigneCours, { Rond } from './LigneCours';

const ICONES = { documents: FileText, liens: Link, videos: Video };

export const iconeSupport = (support) => ICONES[typeSupport(support)];

/** `tete` : la pastille du cours dans « À faire » ; `details` : le nom du cours ; `nouveau` : le mot à écrire, dans le Flux */
export function LigneDevoir({ devoir, tete = <Rond icone={ClipboardList} fort />, details, nouveau, tx, langue, onPress }) {
  return <LigneCours tete={tete} titre={devoir.titre} details={details} etat={direDevoir(devoir, tx.aRendre, langue)} nouveau={nouveau} aide={tx.aRendre.aide} onPress={onPress} />;
}

/** « PDF, 420 Ko, 21 déc. » ; le poids reste écrit avant tout téléchargement (N3, R10) */
const direSupport = (s, tx, quand) => {
  const type = typeSupport(s);
  const lien = s.type === 'lien';
  const { format } = formatDe(s.type_mime);
  const genre = type === 'videos' ? tx.video : lien ? tx.lien : format === 'FICHIER' ? tx.document : format;
  return [genre, lien ? '' : formatTaille(s.taille), quand].filter(Boolean).join(', ');
};

export function LigneSupport({ support, quand, nouveau, tx, onPress }) {
  const local = support.type !== 'lien' && Boolean(dejaTelecharge({ id: `classe-${support.id_support}`, file_size: support.taille, mime_type: support.type_mime }));
  return <LigneCours tete={<Rond icone={iconeSupport(support)} />} titre={support.titre} details={[support.description, direSupport(support, tx.supports, quand), local && tx.supports.surTelephone]} nouveau={nouveau} chevron={false} onPress={onPress} />;
}

const PHRASES = { horsLigne: 'horsLigne', introuvable: 'retire' };

/** `rate` : l'état rendu par classerLecture ; un support retiré propose la Bibliothèque */
export function EchecSupport({ rate, tx, onReessayer, onBibliotheque }) {
  return (
    <EtatLecture
      compact
      etat={rate}
      phrase={tx.supports[PHRASES[rate] ?? 'indisponible']}
      libelleReessayer={tx.reessayer}
      onReessayer={onReessayer}
      action={rate === 'introuvable' ? { libelle: tx.supports.ouvrirBibliotheque, onPress: onBibliotheque } : undefined}
    />
  );
}
