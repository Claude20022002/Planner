// Rôle : bouton rond à icône du minuteur (MOB-30, avenant 2) ; son mot se lit au lecteur d'écran.
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';

/** `plein` : l'action principale, en couleur d'action ; `cote` : le diamètre, 48 points au moins */
export default function BoutonRond({ icone, libelle, onPress, plein = false, inactif = false, aide, cote = 72 }) {
  const { couleurs } = useTheme();
  return (
    <Appui
      onPress={onPress}
      disabled={inactif}
      haptique={plein}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      accessibilityHint={aide}
      accessibilityState={{ disabled: inactif }}
      className={`items-center justify-center rounded-pilule border ${plein ? 'border-accent bg-accent' : 'border-filet bg-cellule'} ${inactif ? 'opacity-45' : ''}`}
      style={{ width: cote, height: cote }}
    >
      <Icone de={icone} taille={Math.round(cote * 0.4)} couleur={plein ? couleurs.surAccent : couleurs.lettre} />
    </Appui>
  );
}
