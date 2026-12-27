// Rôle : la ligne commune de « Mes cours », d'un cours et d'« À faire » (COU-16) : un rond, un titre, ses détails, un état ; elle se lit en une fois et se touche en entier.
import { Text, View } from 'react-native';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import Clock from 'lucide-react-native/icons/clock';
import { couleurs as charte } from '../../../shared/charte/index.js';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { Chevron } from './Partie';

const ROND = 'h-11 w-11 items-center justify-center rounded-pilule';
const FORME = 'min-h-16 flex-row items-center gap-3 px-4 py-3';

/** Rond d'icône ; `fort` : ce qui se rend (devoir, projet), sur le bleu pâle de la charte */
export function Rond({ icone, fort = false }) {
  const { couleurs } = useTheme();
  return (
    <View className={fort ? ROND : `${ROND} bg-fond`} style={fort ? { backgroundColor: charte['bleu-pale'] } : undefined}>
      <Icone de={icone} taille={22} couleur={fort ? charte['bleu-nuit'] : couleurs.lettreAttenuee} />
    </View>
  );
}

/** L'état d'un devoir : une icône et une phrase, jamais la seule couleur (RI-20). L'orange reste à l'icône : un texte orange se lit mal (G2-9). */
function Etat({ etat }) {
  const { couleurs } = useTheme();
  if (!etat?.ton) return etat?.texte ? <Text className="font-texte text-sm text-lettre-attenuee">{etat.texte}</Text> : null;
  const retard = etat.ton === 'retard';
  return (
    <View className="flex-row items-center gap-1">
      <Icone de={retard ? Clock : CircleCheck} taille={16} couleur={retard ? couleurs.reporte : couleurs.enCours} />
      <Text className={`shrink font-demi text-sm ${retard ? 'text-lettre' : 'text-en-cours'}`}>{etat.texte}</Text>
    </View>
  );
}

/**
 * `tete` : rond, pastille ou photo ; `details` : textes sous le titre ; `etat` : { ton, texte } ; `nouveau` : la
 * nouveauté écrite ; `chevron` : retiré quand la ligne ouvre un fichier. Sans `onPress`, elle se lit seulement.
 */
export default function LigneCours({ tete, titre, details = [], etat, nouveau, aide, chevron = true, onPress }) {
  const lignes = details.filter(Boolean);
  const lu = [titre, ...lignes, etat?.texte, nouveau].filter(Boolean).join(', ');
  const contenu = (
    <>
      {tete}
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre">{titre}</Text>
        {lignes.map((ligne) => <Text key={ligne} className="font-texte text-sm text-lettre-attenuee">{ligne}</Text>)}
        <Etat etat={etat} />
        {nouveau ? <Text className="font-demi text-sm text-accent">{nouveau}</Text> : null}
      </View>
      {onPress && chevron ? <Chevron /> : null}
    </>
  );
  if (!onPress) return <View accessible accessibilityLabel={lu} className={FORME}>{contenu}</View>;
  return <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={lu} accessibilityHint={aide} className={FORME}>{contenu}</Appui>;
}
