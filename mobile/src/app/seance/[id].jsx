// Rôle : détail d'un cours (avenant 2, § 9) : la séance touchée, puis ce qui dépend du cours (à rendre, supports, questions de classe).
import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { lireCache } from '../../cache';
import { useAuth } from '../../auth/AuthContext';
import AccesAppel from '../../appel/AccesAppel';
import { peutFaireLAppel, peutPreparerHorsLigne } from '../../appel/statuts';
import BlocAFaire from '../../seance/BlocAFaire';
import BlocQuestions from '../../seance/BlocQuestions';
import BlocSupports from '../../seance/BlocSupports';
import EnteteSeance from '../../seance/EnteteSeance';
import InfosSeance from '../../seance/InfosSeance';
import { classeDeLaSeance, retrouverSeance } from '../../seance/donnees';
import { cleSemaine, lundiDe } from '../../semaine/prechargement';
import BoutonEntete from '../../ui/BoutonEntete';

/**
 * Ouvert depuis Aujourd'hui ou le Planning (`/seance/<id>?date=AAAA-MM-JJ`). La séance s'affiche tout de
 * suite (celle qu'on vient de toucher, ou la copie de sa semaine) ; chaque bloc du cours charge seul.
 * L'enseignant (MOB-02) y trouve l'entrée de l'appel le jour de la séance, et les blocs de l'étudiant
 * (à rendre, supports, questions) ne sont pas à lui. Le nom du titulaire ne s'affiche qu'aux autres
 * enseignants de la séance.
 */
export default function DetailSeance() {
  const { t } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const { utilisateur, role } = useAuth();
  const enseignant = role === 'enseignant';
  const { id, date } = useLocalSearchParams();
  // undefined : en cours de lecture (instantané) ; null : introuvable
  const [seance, setSeance] = useState(undefined);
  const [misAJour, setMisAJour] = useState(null);

  useEffect(() => {
    let fini = false;
    retrouverSeance(id, date).then(
      (s) => !fini && setSeance(s),
      () => !fini && setSeance(null)
    );
    return () => {
      fini = true;
    };
  }, [id, date]);

  // Hors ligne : heure de la copie de la semaine (MOB-06)
  useEffect(() => {
    let fini = false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date ?? ''))) return undefined;
    (async () => {
      try {
        if ((await Network.getNetworkStateAsync()).isConnected) return;
        const cache = await lireCache(cleSemaine(lundiDe(new Date(`${date}T12:00:00`))));
        if (!fini && cache?.le) setMisAJour(cache.le);
      } catch {
        // l'heure manque, la séance s'affiche quand même
      }
    })();
    return () => {
      fini = true;
    };
  }, [date]);

  const classe = seance ? classeDeLaSeance(seance) : null;
  const appel = enseignant && seance ? peutFaireLAppel(seance) : false;
  const horsLigne = enseignant && seance ? peutPreparerHorsLigne(seance) : false;
  // Le titulaire ne relit pas son propre nom ; un co-enseignant, lui, lit à qui la séance revient
  const sansEnseignant = Boolean(enseignant && seance && utilisateur?.id_user != null && String(seance.teacherId) === String(utilisateur.id_user));
  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  return (
    <Ecran titre={t('app.seance.titre')} droite={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
        {seance === null ? <Message>{t('app.seance.introuvable')}</Message> : null}
        {seance ? (
          <>
            <EnteteSeance seance={seance} />
            <InfosSeance seance={seance} misAJour={misAJour} sansEnseignant={sansEnseignant} />
            {appel || horsLigne ? <AccesAppel seance={seance} appelPossible={appel} /> : null}
            {enseignant ? null : (
              <>
                <BlocAFaire idCours={classe?.idCours} />
                {classe ? <BlocSupports classe={classe} nomCours={seance.course} code={seance.courseCode} /> : null}
                {classe ? <BlocQuestions classe={classe} nomCours={seance.course} code={seance.courseCode} /> : null}
              </>
            )}
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
