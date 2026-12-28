// Rôle : Stages encadrés de l'enseignant (MOB-23, lot 3) : les seules conventions dont il est le référent, les signées d'abord ; en ligne seulement.
import { useCallback, useRef, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { useAuth } from '../../auth/AuthContext';
import Ecran from '../../board/Ecran';
import { chargerStagesEncadres } from '../../enseignant/stages/api';
import { textePeriode } from '../../stage/convention';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import Groupe from '../../ui/Groupe';

export default function StagesEncadres() {
  const { t, i18n } = useTranslation();
  const tx = (cle, options) => t(`app.stagesEncadres.${cle}`, options);
  const router = useRouter();
  const { utilisateur } = useAuth();
  const [idUser, email] = [utilisateur?.id_user, utilisateur?.email];
  const [stages, setStages] = useState([]);
  const [lecture, setLecture] = useState('chargement');
  const numero = useRef(0);

  const charger = useCallback(async () => {
    const ici = ++numero.current;
    try {
      const lus = await chargerStagesEncadres({ id_user: idUser, email });
      if (ici !== numero.current) return;
      setStages(lus);
      setLecture(null);
    } catch (e) {
      if (ici === numero.current) setLecture(classerLecture(e));
    }
  }, [idUser, email]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  return (
    <Ecran titre={tx('titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 32, paddingTop: 8 }}>
        {lecture ? <EtatLecture etat={lecture} phrase={tx('listeEchec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
        {!lecture && !stages.length ? <EtatLecture etat="vide" phrase={tx('vide')} /> : null}
        {!lecture ? (
          <Groupe>
            {stages.map((s) => {
              const lignes = [tx('chez', { entreprise: s.entreprise }), textePeriode(s.debut, s.fin, i18n.language), tx(`statuts.${s.statut}`)].filter(Boolean);
              return (
                <Appui
                  key={s.id}
                  onPress={() => router.push(`/stages-encadres/${s.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={[s.etudiant, ...lignes].join(', ')}
                  accessibilityHint={tx('ouvrir')}
                  className="min-h-12 gap-1 px-4 py-3"
                >
                  <Text className="font-demi text-base text-lettre">{s.etudiant}</Text>
                  {lignes.map((ligne) => <Text key={ligne} className="font-texte text-sm text-lettre-attenuee">{ligne}</Text>)}
                </Appui>
              );
            })}
          </Groupe>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
