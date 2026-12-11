// Rôle : résultat du scan du renouveau : une icône et un texte, le détail de la séance, l'action suivante.
// Jamais la couleur seule : l'icône et le mot disent la même chose. Le résultat est annoncé dès qu'il
// apparaît (région vivante polie), sans que l'étudiant ait à le chercher.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Bouton from './Bouton';
import Texte from './Texte';
import { ICONES } from './icones';
import { ESPACES, MARGE, couleursStatut } from './jetons';
import { useTheme } from './Theme';

/**
 * `resultat` : { ok, texte, detail, changement, horsLigne } — `detail` : les lignes de la séance ;
 * `changement` : le serveur a refusé parce que le compte est lié à un autre téléphone ; `horsLigne` : le
 * code n'est pas parti.
 */
export default function ResultatScan({ resultat, surFermer, surRecommencer, surChangementTelephone, style }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { ok = false, texte, detail = [], changement = false, horsLigne = false } = resultat ?? {};
  const Icone = ok ? ICONES.coche : horsLigne ? ICONES.sansReseau : ICONES.alerte;
  // Un échec réseau n'est pas un refus : ni la couleur ni l'icône de l'état annulé
  const teinte = ok ? couleursStatut(theme, 'confirme').texte : horsLigne ? theme.surFondSombre : couleursStatut(theme, 'annule').texte;
  return (
    <View accessibilityLiveRegion="polite" style={[{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: ESPACES[4], paddingHorizontal: MARGE }, style]}>
      <Icone size={56} color={teinte} accessibilityElementsHidden importantForAccessibility="no" />
      <Texte variante="titre" teinte={theme.surFondSombre} style={{ textAlign: 'center' }}>
        {texte}
      </Texte>
      {detail.map((ligne) => (
        <Texte key={ligne} variante="secondaire" role="lettreDouce" style={{ textAlign: 'center' }}>
          {ligne}
        </Texte>
      ))}
      <Bouton
        titre={t(ok ? 'renouveau:commun.fermer' : 'renouveau:scan.recommencer')}
        onPress={ok ? surFermer : surRecommencer}
        style={{ alignSelf: 'stretch' }}
      />
      {changement ? (
        <Bouton variante="discret" titre={t('app.appel.changeTelephone')} onPress={surChangementTelephone} style={{ alignSelf: 'stretch' }} />
      ) : null}
    </View>
  );
}
