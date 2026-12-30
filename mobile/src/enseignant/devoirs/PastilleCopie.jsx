// Rôle : l'état d'une copie d'un coup d'œil : un signe, un mot et une couleur de la charte. La couleur ne porte jamais le sens seule.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Check from 'lucide-react-native/icons/check';
import Circle from 'lucide-react-native/icons/circle';
import Clock from 'lucide-react-native/icons/clock';
import { couleurStatut, fondStatut, useTheme } from '../../theme';
import Icone from '../../ui/Icone';

/** `statut` : la couleur de la charte ; sans statut, le gris du texte, sur le fond de l'écran. */
export const SIGNES = {
  rendu: { icone: Check, statut: 'confirme' },
  papier: { icone: Check, statut: 'confirme' },
  retard: { icone: Clock, statut: 'reporte' },
  nonRendu: { icone: Circle, statut: null },
};

export const couleursCopie = (theme, etat) => {
  const { statut } = SIGNES[etat];
  return statut
    ? { texte: couleurStatut(theme, statut), fond: fondStatut(theme, statut) }
    : { texte: theme.couleurs.lettreAttenuee, fond: theme.couleurs.fond };
};

/** `etat` : celui d'`etatCopie`. */
export default function PastilleCopie({ etat }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { texte, fond } = couleursCopie(theme, etat);
  return (
    <View className="flex-row items-center gap-1 rounded-pilule px-2 py-1" style={{ backgroundColor: fond }}>
      <Icone de={SIGNES[etat].icone} taille={16} couleur={texte} epaisseur={2.5} />
      <Text className="font-demi text-sm" style={{ color: texte }}>{t(`app.devoirsEnseignant.etats.${etat}`)}</Text>
    </View>
  );
}
