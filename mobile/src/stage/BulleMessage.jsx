// Rôle : une bulle de la conversation d'un stage (MOB-23, lot 3, avenant du 28 déc.) : « moi » d'un côté dans la couleur d'action, l'autre en face (STA-05, lot D1) ; le lecteur d'écran lit l'auteur, la date et le texte d'un seul tenant.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { heure, jourEtHeure } from '../quand';
import { espaceDuFil } from './fil';

const DATE = { day: 'numeric', month: 'short', year: 'numeric' };
const LARGEUR = { maxWidth: '82%' };
// Le coin serré est du côté de l'auteur ; début et fin de ligne, et non gauche et droite : la bulle se retourne en arabe
const COIN = 6;
const COINS = { moi: { borderEndEndRadius: COIN }, autre: { borderEndStartRadius: COIN } };

/** `lecteur` : le rôle de qui lit, `referent` ou `etudiant`. `debut`, `fin` : la place du message dans son groupe (fil.js). L'heure ne s'écrit que sous le dernier ; le lecteur d'écran la dit pour chacun. */
export default function BulleMessage({ message, lecteur, debut, fin }) {
  const { t, i18n } = useTranslation();
  const sien = message.role === lecteur;
  const auteur = t(`${espaceDuFil(lecteur)}.auteurs.${message.role === 'referent' ? 'referent' : 'etudiant'}`);
  const quand = jourEtHeure(message.date, i18n.language, DATE);
  const horaire = fin ? heure(message.date, i18n.language) : '';
  return (
    <View
      accessible
      accessibilityLabel={`${[auteur, quand].filter(Boolean).join(', ')}. ${message.texte}`}
      className={`gap-1 ${sien ? 'self-end items-end' : 'self-start items-start'} ${debut ? 'mt-3' : 'mt-1'}`}
      style={LARGEUR}
    >
      <View className={`rounded-grand px-4 py-2 ${sien ? 'bg-accent' : 'border border-filet bg-cellule'}`} style={fin ? COINS[sien ? 'moi' : 'autre'] : undefined}>
        <Text className={`font-texte text-base ${sien ? 'text-sur-accent' : 'text-lettre'}`}>{message.texte}</Text>
      </View>
      {horaire ? <Text className="px-1 font-texte text-xs text-lettre-attenuee">{horaire}</Text> : null}
    </View>
  );
}
