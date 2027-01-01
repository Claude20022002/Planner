// Rôle : l'icône de chaque type de question (MOB-25, lot B), la même dans la liste des types et sur les cartes ; et celle de son média (MOB-29).
import AlignLeft from 'lucide-react-native/icons/align-left';
import ArrowLeftRight from 'lucide-react-native/icons/arrow-left-right';
import Brackets from 'lucide-react-native/icons/brackets';
import CircleDot from 'lucide-react-native/icons/circle-dot';
import Hash from 'lucide-react-native/icons/hash';
import ImageIcone from 'lucide-react-native/icons/image';
import ListOrdered from 'lucide-react-native/icons/list-ordered';
import SquareCheck from 'lucide-react-native/icons/square-check';
import TextCursorInput from 'lucide-react-native/icons/text-cursor-input';
import ToggleLeft from 'lucide-react-native/icons/toggle-left';
import Video from 'lucide-react-native/icons/video';
import Volume2 from 'lucide-react-native/icons/volume-2';

const ICONES = {
  choix_unique: CircleDot,
  choix_multiple: SquareCheck,
  vrai_faux: ToggleLeft,
  reponse_courte: TextCursorInput,
  numerique: Hash,
  ordre: ListOrdered,
  association: ArrowLeftRight,
  texte_trous: Brackets,
  reponse_libre: AlignLeft,
  zone_image: ImageIcone,
};

export const iconeDuType = (type) => ICONES[type] ?? AlignLeft;

export const iconeDuMedia = (nature) => ({ audio: Volume2, video: Video })[nature] ?? ImageIcone;
