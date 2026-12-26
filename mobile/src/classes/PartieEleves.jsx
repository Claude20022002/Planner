// Rôle : étudiants d'une classe (MOB-23, lot 1 ; recherche et tri : MOB-25, lot A) : nom et prénom seulement, jamais e-mail ni téléphone.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { eleveAffiche } from './api';
import { chercherEleves, initialesEleve, trierEleves } from './eleves';
import ChampTexte from '../formulaire/ChampTexte';
import EtatLecture from '../ui/EtatLecture';
import Groupe from '../ui/Groupe';

export default function PartieEleves({ eleves }) {
  const { t } = useTranslation();
  const [recherche, setRecherche] = useState('');
  const liste = trierEleves((eleves ?? []).map(eleveAffiche));
  if (!liste.length) return <EtatLecture etat="vide" phrase={t('app.classes.aucunEleve')} />;
  const trouves = chercherEleves(liste, recherche);
  return (
    <View className="gap-4 pb-10">
      <View className="px-4">
        <ChampTexte libelle={t('app.classes.chercherNom')} value={recherche} onChangeText={setRecherche} autoCapitalize="none" autoCorrect={false} returnKeyType="search" />
      </View>
      <View accessibilityLiveRegion="polite">
        {!trouves.length ? <EtatLecture etat="filtre" phrase={t('app.classes.aucunNom')} libelleEffacer={t('app.classes.effacerRecherche')} onEffacer={() => setRecherche('')} /> : null}
      </View>
      <Groupe>
        {trouves.map((e) => (
          <View key={e.id_user} accessible accessibilityLabel={[e.nom, e.prenom].filter(Boolean).join(' ')} className="min-h-12 flex-row items-center gap-3 px-4 py-3">
            <View className="h-10 w-10 items-center justify-center rounded-pilule bg-fond">
              <Text className="font-demi text-sm text-lettre" maxFontSizeMultiplier={1.2}>{initialesEleve(e)}</Text>
            </View>
            <View className="flex-1">
              <Text className="font-demi text-base text-lettre">{e.nom || e.prenom}</Text>
              {e.nom && e.prenom ? <Text className="font-texte text-base text-lettre">{e.prenom}</Text> : null}
            </View>
          </View>
        ))}
      </Groupe>
    </View>
  );
}
