// Rôle : groupe Réglages du Compte : langue et apparence en une ligne chacune, vibrations, pièces jointes.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import FeuilleChoix from '../etudes/FeuilleChoix';
import { changerLangue } from '../i18n';
import { MODES, usePreferenceTheme, useTheme } from '../theme';
import Appui from '../ui/Appui';
import { Filet } from '../ui/Groupe';
import Icone from '../ui/Icone';
import { changerHaptique, haptiqueActif } from '../ui/haptique';
import { changerReglagePieces, toujoursTelecharger } from '../ui/reglagePieces';
import LigneBascule from './LigneBascule';

const LANGUES = [{ id: 'fr', nom: 'Français' }, { id: 'en', nom: 'English' }];

/** Le réglage et sa valeur d'aujourd'hui ; les autres choix ne se montrent qu'à l'appui. Texte agrandi : la valeur passe dessous. */
function LigneListe({ titre, valeur, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={`${titre}, ${valeur}`} className="min-h-12 flex-row items-center gap-3 px-4 py-3">
      <View className="flex-1 flex-row flex-wrap justify-between gap-x-3">
        <Text className="font-texte text-base text-lettre">{titre}</Text>
        <Text className="font-texte text-base text-lettre-attenuee">{valeur}</Text>
      </View>
      <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
    </Appui>
  );
}

export default function GroupeReglages({ textes }) {
  const { t, i18n } = useTranslation();
  const { preference, changer } = usePreferenceTheme();
  const [liste, setListe] = useState(null);
  const [vibrations, setVibrations] = useState(haptiqueActif());
  const [pieces, setPieces] = useState(toujoursTelecharger());
  const langue = LANGUES.find(({ id }) => i18n.language?.startsWith(id)) ?? LANGUES[0];
  const nomMode = (mode) => t(`app.compte.modes.${mode}`);
  const fermer = () => setListe(null);

  return (
    <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
      <Text className="px-4 pt-3 font-texte text-sm text-lettre-attenuee" accessibilityRole="header">{textes.reglages}</Text>
      <LigneListe titre={t('app.compte.langue')} valeur={langue.nom} onPress={() => setListe('langue')} />
      <Filet />
      <LigneListe titre={t('app.compte.theme')} valeur={nomMode(preference.mode)} onPress={() => setListe('theme')} />
      <Filet />
      <LigneBascule titre={t('app.compte.vibrations')} aide={t('app.compte.vibrationsAide')} valeur={vibrations} onChanger={(oui) => { setVibrations(oui); changerHaptique(oui); }} />
      <Filet />
      {/* Pièces jointes sur données mobiles (avenant 6, lot 13i) : éteint par défaut, gardé sur l'appareil */}
      <LigneBascule titre={t('app.pieces.toujours')} aide={t('app.pieces.toujoursAide')} valeur={pieces} onChanger={(oui) => { setPieces(oui); changerReglagePieces(oui); }} />
      <FeuilleChoix
        visible={liste === 'langue'}
        titre={t('app.compte.langue')}
        fermer={fermer}
        options={LANGUES.map(({ id, nom }) => ({ cle: id, libelle: nom, choisi: id === langue.id, onPress: () => changerLangue(id) }))}
      />
      <FeuilleChoix
        visible={liste === 'theme'}
        titre={t('app.compte.theme')}
        fermer={fermer}
        options={MODES.map((mode) => ({ cle: mode, libelle: nomMode(mode), choisi: mode === preference.mode, onPress: () => changer({ mode }) }))}
      />
    </View>
  );
}
