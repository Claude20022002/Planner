import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ExternalLink from 'lucide-react-native/icons/external-link';
import LayoutGrid from 'lucide-react-native/icons/layout-grid';
import Library from 'lucide-react-native/icons/library';
import X from 'lucide-react-native/icons/x';
import { ESPACES, adresseEspace } from '../../../shared/espaces.js';
import { libelle } from '../../../shared/jeux/catalogue.js';
import { CIBLE_TACTILE, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import Feuille from '../verre/Feuille';
import { apresFermeture, ouvrirSurLeWeb } from './ouvrir';

/** Écran de l'application pour chaque espace */
const ECRAN = { planner: '/', bibliotheque: '/bibliotheque' };
const ICONE = { planner: CalendarDays, bibliotheque: Library };
// Pas d'espace Quiz : un quiz n'apparaît que lorsqu'un enseignant lance une partie (scan du QR projeté)
const ESPACES_APPLICATION = ESPACES.filter((e) => ECRAN[e.code]);

/**
 * Bouton des espaces (en-tête de chaque onglet) : la feuille liste Planner et la Bibliothèque.
 * Toucher un espace l'ouvre dans l'application ; « Site web » ouvre son interface complète, déjà
 * connecté. Tout espace est donc à deux gestes.
 */
export default function BoutonEspaces() {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const [ouvert, setOuvert] = useState(false);

  return (
    <>
      <Appui
        onPress={() => setOuvert(true)}
        accessibilityRole="button"
        accessibilityLabel={t('app.espaces.ouvrir')}
        style={{ width: CIBLE_TACTILE, height: CIBLE_TACTILE }}
        className="items-center justify-center"
      >
        <Icone de={LayoutGrid} couleur={couleurs.lettre} />
      </Appui>
      {ouvert ? <FeuilleEspaces fermer={() => setOuvert(false)} /> : null}
    </>
  );
}

function FeuilleEspaces({ fermer }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const allerA = (code) => {
    fermer();
    router.navigate(ECRAN[code]);
  };
  // Sur iPhone, le navigateur ne s'ouvre pas tant que la feuille se ferme : on attend la fin
  const surLeWeb = (chemin) => {
    fermer();
    apresFermeture(() => ouvrirSurLeWeb(chemin, couleurs));
  };

  return (
    <Feuille fermer={fermer} style={{ maxHeight: '85%' }}>
      <View className="flex-row items-center pl-4 pr-1 pt-1">
        <Text className="flex-1 font-gras text-xl text-lettre" accessibilityRole="header">
          {t('app.espaces.titre')}
        </Text>
        <Appui onPress={fermer} accessibilityRole="button" accessibilityLabel={t('app.commun.fermer')} style={{ width: CIBLE_TACTILE, height: CIBLE_TACTILE }} className="items-center justify-center">
          <Icone de={X} />
        </Appui>
      </View>
      <ScrollView>
        <View className="gap-3 px-4 pt-2">
          {ESPACES_APPLICATION.map((e) => {
            const chemin = adresseEspace(e.code);
            const titre = libelle(e.titre, i18n.language);
            const resume = libelle(e.resume, i18n.language);
            return (
              <View key={e.code} className="flex-row items-center gap-2 rounded-petit bg-cellule">
                <View className="flex-1">
                  <Appui onPress={() => allerA(e.code)} accessibilityRole="button" accessibilityLabel={`${titre}. ${resume}`} className="min-h-[64px] flex-row items-center gap-4 px-4 py-3">
                    <View className="h-10 w-10 items-center justify-center rounded-pilule bg-fond">
                      <Icone de={ICONE[e.code]} couleur={couleurs.accent} />
                    </View>
                    <View className="flex-1">
                      <Text className="font-demi text-base text-lettre">{titre}</Text>
                      <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee" numberOfLines={2}>{resume}</Text>
                    </View>
                  </Appui>
                </View>
                {chemin ? (
                  <Appui
                    onPress={() => surLeWeb(chemin)}
                    accessibilityRole="link"
                    accessibilityLabel={t('app.espaces.siteDe', { espace: titre })}
                    style={{ minHeight: CIBLE_TACTILE }}
                    className="mr-2 flex-row items-center gap-1 rounded-commande border border-filet px-3"
                  >
                    <Icone de={ExternalLink} taille={16} />
                    <Text className="font-moyen text-sm text-lettre">{t('app.espaces.web')}</Text>
                  </Appui>
                ) : null}
              </View>
            );
          })}
        </View>
        <Text className="px-4 pb-4 pt-3 font-texte text-xs leading-[17px] text-lettre-attenuee">{t('app.espaces.aide')}</Text>
      </ScrollView>
    </Feuille>
  );
}
