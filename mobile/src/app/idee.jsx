// Rôle : déposer une idée de projet. Elle paraît dans la Bibliothèque. Hors connexion, rien ne part.
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { DIFFICULTES } from '../../../shared/avisStage.js';
import Ecran from '../board/Ecran';
import { chargerFilieres, deposerIdee } from '../api/donnees';
import { cleEchecIdee, preparerDepot } from '../bibliotheque/idee';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import { Squelette } from '../ui/Squelette';

const VIDE = { titre: '', description: '', id_filiere: null, niveau: '', semaines: '', difficulte: '' };
const CHAMPS = ['titre', 'description', 'niveau', 'semaines', 'difficulte'];

export default function Idee() {
  const { couleurs } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const [champs, setChamps] = useState(VIDE);
  const [filieres, setFilieres] = useState([]);
  const [etat, setEtat] = useState({ envoi: false, cle: null });

  useEffect(() => {
    let vivant = true;
    chargerFilieres().then((liste) => vivant && setFilieres(liste)).catch(() => vivant && setFilieres([]));
    return () => {
      vivant = false;
    };
  }, []);

  const maj = (cle) => (valeur) => setChamps((c) => ({ ...c, [cle]: valeur }));

  const envoyer = async () => {
    const reseau = await Network.getNetworkStateAsync().catch(() => ({ isConnected: false }));
    const prepare = preparerDepot(champs, reseau);
    if (!prepare.envoi) {
      setEtat({ envoi: false, cle: prepare.cle });
      return;
    }
    setEtat({ envoi: true, cle: null });
    try {
      await deposerIdee(prepare.corps);
      router.back();
    } catch (erreur) {
      setEtat({ envoi: false, cle: cleEchecIdee(erreur) });
    }
  };

  const message = etat.cle ? t(CHAMPS.includes(etat.cle) ? `app.idee.champs.${etat.cle}` : `app.idee.${etat.cle}`) : '';

  const champ = (cle, libelle, options = {}) => (
    <View className="gap-1.5">
      <Text className="font-texte text-sm text-lettre-attenuee">{libelle}</Text>
      <TextInput
        value={champs[cle]}
        onChangeText={maj(cle)}
        placeholder={options.aide}
        placeholderTextColor={couleurs.lettreAttenuee}
        maxLength={options.max}
        multiline={Boolean(options.multiline)}
        keyboardType={options.clavier}
        textAlignVertical={options.multiline ? 'top' : 'center'}
        accessibilityLabel={libelle}
        className={`rounded-commande border border-filet bg-cellule px-3 font-texte text-base text-lettre ${options.multiline ? 'min-h-36 py-3' : 'min-h-12'}`}
      />
    </View>
  );

  const pastille = (cle, actif, onPress, libelle) => (
    <Appui
      key={cle}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: actif }}
      className={`min-h-12 justify-center rounded-pilule px-3.5 ${actif ? 'bg-accent' : 'border border-filet'}`}
    >
      <Text className={`font-demi text-sm ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{libelle}</Text>
    </Appui>
  );

  return (
    <Ecran titre={t('app.idee.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }} keyboardShouldPersistTaps="handled">
          <View className="gap-3 px-4 pt-4">
            <Text className="font-texte text-base leading-6 text-lettre-attenuee">{t('app.idee.intro')}</Text>
            {champ('titre', t('app.idee.titreChamp'), { max: 150 })}
            {champ('description', t('app.idee.description'), { max: 2000, multiline: true, aide: t('app.idee.descriptionAide') })}
            {filieres.length ? (
              <View className="-mx-4">
                <Text className="px-4 font-texte text-sm text-lettre-attenuee">{t('app.idee.filiere')}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 8 }}>
                  {pastille('aucune', champs.id_filiere === null, () => maj('id_filiere')(null), t('app.idee.filiereAucune'))}
                  {filieres.map((filiere) => pastille(
                    filiere.id,
                    champs.id_filiere === filiere.id,
                    () => maj('id_filiere')(filiere.id),
                    [filiere.code, filiere.nom].filter(Boolean).join(', '),
                  ))}
                </ScrollView>
              </View>
            ) : null}
            {champ('niveau', t('app.idee.niveau'), { max: 50 })}
            {champ('semaines', t('app.idee.semaines'), { clavier: 'number-pad', max: 2 })}
            <Text className="font-texte text-sm text-lettre-attenuee">{t('app.idee.difficulte')}</Text>
            <View className="flex-row flex-wrap gap-2">
              {DIFFICULTES.map((difficulte) => pastille(difficulte, champs.difficulte === difficulte, () => maj('difficulte')(difficulte), t(`app.bibliotheque.difficultes.${difficulte}`)))}
            </View>
          </View>
          <View className="gap-3 px-4 pt-3">
            <Appui
              onPress={envoyer}
              disabled={etat.envoi}
              haptique
              accessibilityRole="button"
              accessibilityState={{ disabled: etat.envoi, busy: etat.envoi }}
              className="min-h-12 items-center justify-center rounded-pilule bg-accent px-5"
            >
              {etat.envoi ? <Squelette className="h-4 w-24" /> : <Text className="font-demi text-base text-sur-accent">{t('app.idee.envoyer')}</Text>}
            </Appui>
            {message ? <Text accessibilityLiveRegion="polite" className="font-demi text-base leading-6 text-reporte">{message}</Text> : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
