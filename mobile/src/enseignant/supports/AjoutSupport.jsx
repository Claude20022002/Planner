// Rôle : le bouton d'ajout du dossier : un fichier ou un lien. Le choix s'ouvre dans la page, pas dans une feuille : l'iPhone n'ouvre pas le sélecteur de fichiers pendant qu'une feuille se ferme.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import FileText from 'lucide-react-native/icons/file-text';
import Link from 'lucide-react-native/icons/link';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import { couleursDossier } from './couleursDossier';

function Option({ icone, titre, aide, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={titre} accessibilityHint={aide} className="min-h-12 flex-row items-center gap-3 rounded-petit bg-cellule p-3">
      <Icone de={icone} couleur={couleurs.accent} />
      <View className="flex-1">
        <Text className="font-demi text-base text-lettre">{titre}</Text>
        <Text className="font-texte text-sm text-lettre-attenuee">{aide}</Text>
      </View>
    </Appui>
  );
}

export default function AjoutSupport({ onFichiers, onLien }) {
  const { t } = useTranslation();
  const { surDossier } = couleursDossier(useTheme());
  const [ouvert, setOuvert] = useState(false);
  const choisir = (action) => () => { setOuvert(false); action(); };

  if (!ouvert) {
    return (
      <Appui onPress={() => setOuvert(true)} accessibilityRole="button" accessibilityLabel={t('app.classes.ajouterSupport')} className="min-h-12 items-center justify-center rounded-petit border-2 border-dashed px-4 py-2" style={{ borderColor: surDossier }}>
        <Text className="text-center font-demi text-base" style={{ color: surDossier }}>{t('app.classes.ajouterSupport')}</Text>
      </Appui>
    );
  }
  return (
    <View className="gap-2">
      <Option icone={FileText} titre={t('app.classes.desFichiers')} aide={t('app.classes.desFichiersAide')} onPress={choisir(onFichiers)} />
      <Option icone={Link} titre={t('app.classes.unLien')} aide={t('app.classes.unLienAide')} onPress={choisir(onLien)} />
      <Appui onPress={() => setOuvert(false)} accessibilityRole="button" accessibilityLabel={t('app.classes.fermerAjout')} className="min-h-12 items-center justify-center">
        <Text className="font-demi text-base" style={{ color: surDossier }}>{t('app.classes.fermerAjout')}</Text>
      </Appui>
    </View>
  );
}
