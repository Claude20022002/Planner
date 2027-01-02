// Rôle : icône Lucide de chaque pastille du fil des alertes (lot 13o) ; la liste des pastilles vient de apparence.js, testée contre cette table.
import BellRing from 'lucide-react-native/icons/bell-ring';
import CalendarClock from 'lucide-react-native/icons/calendar-clock';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import CalendarX from 'lucide-react-native/icons/calendar-x';
import Check from 'lucide-react-native/icons/check';
import CirclePause from 'lucide-react-native/icons/circle-pause';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import Clock from 'lucide-react-native/icons/clock';
import DoorOpen from 'lucide-react-native/icons/door-open';
import FileText from 'lucide-react-native/icons/file-text';
import Hand from 'lucide-react-native/icons/hand';
import Info from 'lucide-react-native/icons/info';
import ListChecks from 'lucide-react-native/icons/list-checks';
import Megaphone from 'lucide-react-native/icons/megaphone';
import PenLine from 'lucide-react-native/icons/pen-line';
import Pencil from 'lucide-react-native/icons/pencil';
import Repeat from 'lucide-react-native/icons/repeat';
import Smartphone from 'lucide-react-native/icons/smartphone';
import Trophy from 'lucide-react-native/icons/trophy';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import X from 'lucide-react-native/icons/x';
import Zap from 'lucide-react-native/icons/zap';

export const ICONES_PASTILLES = {
  nouvelle: Megaphone,
  rappel: BellRing,
  annulee: CalendarX,
  salle: DoorOpen,
  report: CalendarClock,
  remplacant: Repeat,
  modifiee: Pencil,
  examen: ClipboardCheck,
  calendrier: CalendarDays,
  horaires: Clock,
  sondage: ListChecks,
  perdus: Hand,
  quiz: Zap,
  resultats: Trophy,
  devoir: PenLine,
  corrige: Check,
  accepte: Check,
  examine: Info,
  refus: X,
  bloque: CirclePause,
  document: FileText,
  telephone: Smartphone,
  avertissement: TriangleAlert,
  erreur: X,
  succes: Check,
  info: Info,
};
