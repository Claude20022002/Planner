// Rôle : Formulaires de l'enseignant (MOB-23 lot 5) : choisir la classe à qui écrire ou dont lire les résultats.
import { useCallback, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { chargerMesClasses } from '../../classes/api';
import { revenirVersApplications } from '../../navigation/applications';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

export default function Formulaires() {
  const { t } = useTranslation();
  const router = useRouter();
  const [classes, setClasses] = useState(null);
  const [lecture, setLecture] = useState(null);

  const charger = useCallback(() => {
    setLecture(null);
    chargerMesClasses().then((l) => setClasses(Array.isArray(l) ? l : []), (e) => setLecture(classerLecture(e)));
  }, []);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  return (
    <Ecran titre={t('app.formulairesProf.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={t('app.formulairesProf.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      <ScrollView>
        <Text className="px-4 pb-1 pt-4 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.formulairesProf.choisirClasse')}</Text>
        {classes?.length === 0 ? <EtatLecture etat="vide" phrase={t('app.formulairesProf.aucuneClasse')} /> : null}
        {(classes ?? []).map((c) => (
          <Appui
            key={`${c.id_cours}-${c.id_groupe}`}
            onPress={() => router.push({ pathname: '/formulaires/[classe]', params: { classe: `${c.id_cours}-${c.id_groupe}`, nom: `${c.nom_cours} · ${c.nom_groupe}` } })}
            accessibilityRole="button"
            className="mx-4 mb-2 min-h-12 justify-center rounded-petit bg-cellule px-4 py-3"
          >
            <Text className="font-demi text-base text-lettre">{c.nom_cours}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{c.nom_groupe}</Text>
          </Appui>
        ))}
      </ScrollView>
    </Ecran>
  );
}
