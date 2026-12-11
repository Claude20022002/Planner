// Rôle : section « Scan » de la galerie du renouveau : le viseur et les états de l'écran, en données fictives.
// La caméra n'est pas rendue (repli assumé : pas d'émulateur) ; sur un téléphone, la route la pose sous le
// viseur. Le thème sombre est imposé ici comme sur l'écran, pour que la galerie montre les mêmes contrastes.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import DemandePermission from './DemandePermission';
import ResultatScan from './ResultatScan';
import Scan from './Scan';
import { SEANCES_FICTIVES } from './apercu';
import { ESPACES, RAYONS, TRAITS } from './jetons';
import { ThemeImpose, useTheme } from './Theme';

const HAUTEUR = 320;

/** Le viseur, puis les six états de l'écran ; aucun appui ne fait quelque chose : la galerie ne scanne rien */
export default function ApercuScan({ style }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const seance = SEANCES_FICTIVES[0];
  const detail = [seance.course, `${seance.startLabel}–${seance.endLabel}`, seance.room];
  const rien = () => {};
  // Chaque état est une fonction : la clé de la liste est portée par le cadre, pas par l'élément qu'il contient
  const etats = [
    ['lecture', () => <Scan permission={{ granted: true, canAskAgain: true }} camera={null} surFermer={rien} />],
    ['attente', () => <Scan permission={null} surFermer={rien} />],
    ['demande', () => <DemandePermission peutDemander surAutoriser={rien} />],
    ['refusee', () => <DemandePermission peutDemander={false} surReglages={rien} />],
    ['presence', () => <ResultatScan resultat={{ ok: true, texte: t('renouveau:scan.ok'), detail }} surFermer={rien} />],
    ['refus', () => <ResultatScan resultat={{ ok: false, texte: t('renouveau:scan.erreur') }} surRecommencer={rien} />],
    ['horsLigne', () => <ResultatScan resultat={{ ok: false, horsLigne: true, texte: t('renouveau:scan.horsLigne') }} surRecommencer={rien} />],
    ['telephone', () => <ResultatScan resultat={{ ok: false, texte: t('renouveau:scan.erreur'), changement: true }} surRecommencer={rien} surChangementTelephone={rien} />],
  ];
  return (
    <ThemeImpose>
      <View style={[{ gap: ESPACES[4] }, style]}>
        {etats.map(([cle, rendre]) => (
          <View
            key={cle}
            style={{ height: HAUTEUR, borderRadius: RAYONS.fiche, borderWidth: TRAITS.bord, borderColor: theme.bord, overflow: 'hidden' }}
          >
            {rendre()}
          </View>
        ))}
      </View>
    </ThemeImpose>
  );
}
