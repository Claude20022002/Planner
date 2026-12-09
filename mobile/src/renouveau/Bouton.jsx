// Rôle : bouton du renouveau : rectangulaire (rayon 10), plein pour l'action principale, contour pour la
// secondaire, texte seul pour la discrète ; 48 px de haut, jamais de pilule. Le libellé reste en place
// pendant l'envoi : un indicateur s'ajoute à côté, rien ne change de taille.
import { ActivityIndicator } from 'react-native';
import Appui from './Appui';
import Texte from './Texte';
import { ESPACES, HAUTEURS, RAYONS, TRAITS } from './jetons';
import { useTheme } from './Theme';

const VARIANTES = {
  principal: (t) => ({ fond: t.action, lettre: t.surAction, bord: t.action, fondAppuye: t.actionAppuyee, lettreAppuyee: t.surAction }),
  secondaire: (t) => ({ fond: t.fiche, lettre: t.lettre, bord: t.bord, fondAppuye: t.selection, lettreAppuyee: t.lettre }),
  discret: (t) => ({ fond: 'transparent', lettre: t.action, bord: 'transparent', fondAppuye: t.selection, lettreAppuyee: t.surSelection }),
};

/**
 * `variante` : principal, secondaire, discret ; `titre` : le libellé traduit ; `charge` : l'action est en
 * cours (indicateur à côté du libellé, bouton annoncé occupé) ; `desactive` : l'action n'est pas possible.
 */
export default function Bouton({ variante = 'principal', titre, onPress, desactive = false, charge = false, icone: Icone, style, styleZone, ...props }) {
  const theme = useTheme();
  const v = VARIANTES[variante](theme);
  const inactif = desactive || charge;
  return (
    <Appui
      onPress={onPress}
      haptique={variante === 'principal'}
      disabled={inactif}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactif, busy: charge }}
      styleZone={styleZone}
      style={(presse) => [
        {
          minHeight: HAUTEURS.bouton,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: ESPACES[2],
          paddingHorizontal: ESPACES[4],
          borderRadius: RAYONS.commande,
          borderWidth: TRAITS.bord,
          borderColor: v.bord,
          backgroundColor: presse ? v.fondAppuye : v.fond,
          opacity: desactive ? 0.5 : 1,
        },
        style,
      ]}
      {...props}
    >
      {(presse) => (
        <>
          {charge ? <ActivityIndicator size="small" color={presse ? v.lettreAppuyee : v.lettre} /> : null}
          {Icone && !charge ? <Icone size={20} color={presse ? v.lettreAppuyee : v.lettre} /> : null}
          <Texte variante="intertitre" teinte={presse ? v.lettreAppuyee : v.lettre}>
            {titre}
          </Texte>
        </>
      )}
    </Appui>
  );
}
