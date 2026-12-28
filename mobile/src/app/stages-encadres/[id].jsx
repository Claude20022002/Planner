// Rôle : un stage vu par son référent (MOB-23, lot 3) : résumé, remises, échanges, puis jalons et présence en lecture. Refusé par le serveur : une phrase, rien de l'étudiant, et ses copies quittent le téléphone.
import { useCallback, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { chargerFicheEncadree, chargerSuiviEncadre } from '../../enseignant/stages/api';
import { effacerCopiesStage } from '../../enseignant/stages/fichiers';
import RemisesStage from '../../enseignant/stages/RemisesStage';
import { textePeriode } from '../../stage/convention';
import SuiviStage from '../../stage/SuiviStage';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

export default function StageEncadre() {
  const { t, i18n } = useTranslation();
  const tx = (cle, options) => t(`app.stagesEncadres.${cle}`, options);
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [fiche, setFiche] = useState(null);
  const [suivi, setSuivi] = useState(null);
  const [lecture, setLecture] = useState('chargement');
  const [lectureSuivi, setLectureSuivi] = useState('chargement');
  const numero = useRef(0);

  const charger = useCallback(async () => {
    const ici = ++numero.current;
    const encore = () => ici === numero.current;
    try {
      const lue = await chargerFicheEncadree(id);
      if (!encore()) return;
      setFiche(lue);
      setLecture(null);
      if (!lue.signee) return;
      if (!lue.conserves) effacerCopiesStage(id);
    } catch (e) {
      if (!encore()) return;
      const etat = classerLecture(e);
      if (etat === 'introuvable') {
        setFiche(null);
        setSuivi(null);
        effacerCopiesStage(id);
      }
      setLecture(etat);
      return;
    }
    try {
      const lu = await chargerSuiviEncadre(id);
      if (!encore()) return;
      setSuivi(lu);
      setLectureSuivi(null);
    } catch (e) {
      if (encore()) setLectureSuivi(classerLecture(e));
    }
  }, [id]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const reessayer = { libelleReessayer: t('app.tableau.reessayer'), onReessayer: charger };
  return (
    <Ecran titre={fiche?.etudiant || tx('ficheTitre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={tx(lecture === 'introuvable' ? 'nonConfie' : 'ficheEchec')} {...reessayer} /> : null}
      {!lecture && fiche ? (
        <ScrollView contentContainerStyle={{ gap: 16, padding: 16, paddingBottom: 32 }}>
          <View className="gap-1 rounded-petit bg-cellule p-4">
            <Text className="font-demi text-base text-lettre">{tx('chez', { entreprise: fiche.entreprise })}</Text>
            {fiche.filiere ? <Text className="font-texte text-sm text-lettre-attenuee">{fiche.filiere}</Text> : null}
            <Text className="font-texte text-sm text-lettre-attenuee">{textePeriode(fiche.debut, fiche.fin, i18n.language)}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{tx(`statuts.${fiche.statut}`)}</Text>
          </View>
          {fiche.signee ? (
            <>
              <RemisesStage fiche={fiche} />
              {fiche.peut.echanger ? (
                <Appui onPress={() => router.push({ pathname: '/stages-encadres/echanges', params: { id: String(fiche.id) } })} accessibilityRole="button" accessibilityLabel={tx('voirEchanges')} className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
                  <Text className="font-demi text-base text-sur-accent">{tx('voirEchanges')}</Text>
                </Appui>
              ) : null}
              {suivi ? <SuiviStage suivi={suivi} /> : <EtatLecture etat={lectureSuivi} phrase={tx('suiviEchec')} compact {...reessayer} />}
            </>
          ) : <Text className="font-texte text-base leading-6 text-lettre">{tx('pasSigne')}</Text>}
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
