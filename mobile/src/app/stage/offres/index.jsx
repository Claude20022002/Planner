// Rôle : offres de stage publiées par l'école, filtrées par filière. La publication reste sur le site.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Search from 'lucide-react-native/icons/search';
import X from 'lucide-react-native/icons/x';
import Ecran, { Message } from '../../../board/Ecran';
import { chargerOffresStage } from '../../../api/donnees';
import { filieresDesOffres, offresFiltrees, periodeOffre, prixOffre } from '../../../stage/offres';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import Icone from '../../../ui/Icone';
import { SqueletteListe } from '../../../ui/Squelette';

export default function OffresDeStage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const [offres, setOffres] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [rafraichit, setRafraichit] = useState(false);
  const [recherche, setRecherche] = useState('');
  const [idFiliere, setIdFiliere] = useState(null);

  const charger = useCallback(
    () =>
      chargerOffresStage()
        .then((liste) => {
          setOffres(liste);
          setErreur(false);
        })
        .catch(() => setErreur(true))
        .finally(() => setRafraichit(false)),
    []
  );

  useEffect(() => {
    charger();
  }, [charger]);

  const filieres = useMemo(() => filieresDesOffres(offres), [offres]);
  const visibles = useMemo(() => offresFiltrees(offres ?? [], { recherche, idFiliere }), [offres, recherche, idFiliere]);
  const periode = (offre) => {
    const p = periodeOffre(offre);
    if (p.type === 'periode') return t('app.stages.periode', { debut: p.debut, fin: p.fin });
    if (p.type === 'debut') return t('app.stages.aPartirDu', { debut: p.debut });
    if (p.type === 'fin') return t('app.stages.jusquAu', { fin: p.fin });
    return null;
  };
  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/ressources'))} />
  );

  return (
    <Ecran titre={t('app.stages.titre')} retour={retour} espaces={false}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas + 24 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={rafraichit} onRefresh={() => { setRafraichit(true); charger(); }} tintColor={couleurs.lettre} colors={[couleurs.cadre]} />}
      >
        <View className="mx-4 mt-3 min-h-12 flex-row items-center gap-2 rounded-commande bg-cellule px-3">
          <Icone de={Search} taille={20} couleur={couleurs.lettreAttenuee} />
          <TextInput
            value={recherche}
            onChangeText={setRecherche}
            placeholder={t('app.stages.rechercher')}
            placeholderTextColor={couleurs.lettreAttenuee}
            className="min-h-12 flex-1 font-texte text-base text-lettre"
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel={t('app.stages.rechercher')}
          />
          {recherche ? (
            <Appui onPress={() => setRecherche('')} accessibilityRole="button" accessibilityLabel={t('app.commun.fermer')} className="h-12 w-12 items-center justify-center">
              <Icone de={X} taille={18} couleur={couleurs.lettreAttenuee} />
            </Appui>
          ) : null}
        </View>

        {filieres.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 12 }}>
            {[{ id: null, nom: t('app.stages.toutesFilieres') }, ...filieres].map((filiere) => {
              const actif = idFiliere === filiere.id;
              return (
                <Appui
                  key={filiere.id ?? 'toutes'}
                  onPress={() => setIdFiliere(filiere.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: actif }}
                  className={`min-h-10 justify-center rounded-pilule px-3.5 ${actif ? 'bg-accent' : 'border border-filet'}`}
                >
                  <Text className={`font-demi text-sm ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{filiere.nom}</Text>
                </Appui>
              );
            })}
          </ScrollView>
        ) : null}

        {!offres && !erreur ? <View className="px-4 pt-4"><SqueletteListe libelle={t('app.commun.chargement')} /></View> : null}
        {erreur ? (
          <View>
            <Message>{t('app.stages.erreur')}</Message>
            <Appui onPress={charger} accessibilityRole="button" className="mx-4 min-h-12 justify-center">
              <Text className="font-demi text-base text-accent">{t('app.tableau.reessayer')}</Text>
            </Appui>
          </View>
        ) : null}
        {offres && visibles.length === 0 ? <Message>{offres.length === 0 ? t('app.stages.aucune') : t('app.stages.aucunFiltre')}</Message> : null}

        {visibles.map((offre) => {
          const prix = prixOffre(offre);
          const lieu = [offre.entreprise, offre.ville].filter(Boolean);
          const precis = [offre.filiere, offre.niveau, periode(offre)].filter(Boolean);
          return (
            <Appui
              key={offre.id}
              onPress={() => router.push({ pathname: '/stage/offres/[id]', params: { id: offre.id } })}
              accessibilityRole="button"
              accessibilityLabel={[offre.titre, offre.entreprise, prix].filter(Boolean).join(', ')}
              className="mx-4 mb-3 flex-row items-center gap-3 rounded-petit bg-cellule p-4"
            >
              <View className="flex-1 gap-0.5">
                <Text className="font-demi text-base leading-6 text-lettre" numberOfLines={2}>{offre.titre}</Text>
                {prix ? <Text className="font-texte text-sm text-lettre">{t('app.stages.parMois', { montant: prix })}</Text> : null}
                {lieu.map((ligne) => <Text key={ligne} className="font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{ligne}</Text>)}
                {precis.map((ligne) => <Text key={ligne} className="font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{ligne}</Text>)}
              </View>
              <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
            </Appui>
          );
        })}
      </ScrollView>
    </Ecran>
  );
}
