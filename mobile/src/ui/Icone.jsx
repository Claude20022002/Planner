import Bell from 'lucide-react-native/icons/bell';
import Calendar from 'lucide-react-native/icons/calendar';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import CalendarPlus from 'lucide-react-native/icons/calendar-plus';
import CalendarX from 'lucide-react-native/icons/calendar-x';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import CircleUserRound from 'lucide-react-native/icons/circle-user-round';
import Columns3 from 'lucide-react-native/icons/columns-3';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import LayoutDashboard from 'lucide-react-native/icons/layout-dashboard';
import LibraryBig from 'lucide-react-native/icons/library-big';
import List from 'lucide-react-native/icons/list';
import LogOut from 'lucide-react-native/icons/log-out';
import Moon from 'lucide-react-native/icons/moon';
import Phone from 'lucide-react-native/icons/phone';
import ScanQrCode from 'lucide-react-native/icons/scan-qr-code';
import Smartphone from 'lucide-react-native/icons/smartphone';
import Sun from 'lucide-react-native/icons/sun';
import WifiOff from 'lucide-react-native/icons/wifi-off';
import { useTheme } from '../theme';

/**
 * Icônes Lucide (ISC) de l'étude du style : un nom français par usage, importé icône par icône
 * (`lucide-react-native/icons/<nom>`) pour ne mettre dans le paquet que celles qui servent.
 * Trait de 2 px, taille 24 par défaut, couleur du texte du thème sauf indication.
 */
export const ICONES = {
  cloche: Bell,
  tableau: LayoutDashboard,
  semaine: CalendarDays,
  scanner: ScanQrCode,
  bibliotheque: LibraryBig,
  compte: CircleUserRound,
  liste: List,
  grille: Columns3,
  mois: Calendar,
  precedent: ChevronLeft,
  suivant: ChevronRight,
  agendaVide: CalendarX,
  ajouterAgenda: CalendarPlus,
  coche: CircleCheck,
  oeil: Eye,
  oeilBarre: EyeOff,
  deconnexion: LogOut,
  telephone: Phone,
  automatique: Smartphone,
  clair: Sun,
  sombre: Moon,
  horsLigne: WifiOff,
};

export default function Icone({ nom, taille = 24, couleur, epaisseur = 2, style }) {
  const { couleurs } = useTheme();
  const Composant = ICONES[nom];
  if (!Composant) return null;
  return <Composant size={taille} color={couleur ?? couleurs.lettre} strokeWidth={epaisseur} style={style} />;
}
