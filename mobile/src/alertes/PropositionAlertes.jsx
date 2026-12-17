// Rôle : au premier lancement, une feuille propose les alertes de planning avant la fenêtre du système.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Bell from 'lucide-react-native/icons/bell';
import Feuille from '../verre/Feuille';
import { etatAutorisation, inscrireAuxNotifications } from '../push';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { doitProposer, propositionFaite, retenirProposition } from './proposition';

const DELAI_MS = 2500;

export default function PropositionAlertes() {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const [visible, setVisible] = useState(false);
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    let actif = true;
    const minuteur = setTimeout(async () => {
      const [autorisation, faite] = await Promise.all([etatAutorisation().catch(() => null), propositionFaite()]);
      if (actif && doitProposer(autorisation, faite)) setVisible(true);
    }, DELAI_MS);
    return () => {
      actif = false;
      clearTimeout(minuteur);
    };
  }, []);

  const fermer = () => {
    retenirProposition();
    setVisible(false);
  };

  const activer = async () => {
    setOccupe(true);
    await retenirProposition();
    await inscrireAuxNotifications().catch(() => null);
    setOccupe(false);
    setVisible(false);
  };

  if (!visible) return null;
  return (
    <Feuille fermer={fermer}>
      <View className="items-center gap-3 px-6 pt-4">
        <Icone de={Bell} taille={40} couleur={couleurs.lettre} />
        <Text className="text-center font-demi text-lg text-lettre" accessibilityRole="header">{t('app.propositionAlertes.titre')}</Text>
        <Text className="text-center font-texte text-base leading-6 text-lettre-attenuee">{t('app.propositionAlertes.texte')}</Text>
        <Appui onPress={activer} disabled={occupe} accessibilityRole="button" className="mt-2 min-h-12 w-full items-center justify-center rounded-pilule bg-accent">
          <Text className="font-demi text-base text-sur-accent">{t('app.propositionAlertes.activer')}</Text>
        </Appui>
        <Appui onPress={fermer} disabled={occupe} accessibilityRole="button" className="min-h-12 justify-center px-4">
          <Text className="font-demi text-base text-lettre">{t('app.propositionAlertes.plusTard')}</Text>
        </Appui>
        <Text className="text-center font-texte text-sm text-lettre-attenuee">{t('app.propositionAlertes.aide')}</Text>
      </View>
    </Feuille>
  );
}
