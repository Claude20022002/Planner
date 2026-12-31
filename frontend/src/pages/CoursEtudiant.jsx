/**
 * Un cours de l'étudiant (COU-16, lot 3) : son bandeau, puis deux onglets, « Flux » et « Travaux et devoirs ».
 * L'onglet reste dans l'adresse. La page réunit toutes mes classes du cours ; celle du prof reste EspaceClasse.
 */
import { useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Skeleton, Tab, Tabs } from '@mui/material';
import DashboardLayout from '../components/layouts/DashboardLayout';
import Bandeau from '../components/coursEtudiant/Bandeau';
import CheminCours from '../components/coursEtudiant/CheminCours';
import { seanceAVenir } from '../components/coursEtudiant/donneesCours';
import { lireOnglet, parametresDe } from '../components/coursEtudiant/ongletCours';
import OngletFlux from '../components/coursEtudiant/OngletFlux';
import OngletTravaux from '../components/coursEtudiant/OngletTravaux';
import QuestionsDuCours from '../components/coursEtudiant/QuestionsDuCours';
import { useCours } from '../hooks/useCoursEtudiant';
import useOuvrirSupport from '../hooks/useOuvrirSupport';
import { aujourdhui } from '../../../shared/dates.js';

const ONGLETS = ['flux', 'travaux'];

function Contenu({ donnees, idGroupe, sondages, chargerSondages, questionnaires, vuLe }) {
  const { t } = useTranslation();
  const [parametres, setParametres] = useSearchParams();
  const ouvrirSupport = useOuvrirSupport();
  const { cours } = donnees;
  const { onglet, questions } = lireOnglet(parametres);
  const avecQuestions = questions || cours.classes.some((c) => c.questions_actives);
  return (
    <>
      <Bandeau cours={cours} />
      <Tabs
        value={onglet}
        onChange={(_, valeur) => setParametres(parametresDe(valeur), { replace: true })}
        aria-label={t('coursEtudiant.onglets.libelle')}
        variant="scrollable"
        scrollButtons={false}
        sx={{ marginBlock: 2, borderBlockEnd: '1px solid', borderColor: 'divider' }}
      >
        {ONGLETS.map((o) => <Tab key={o} id={`onglet-${o}`} value={o} label={t(`coursEtudiant.onglets.${o}`)} sx={{ minBlockSize: 48, fontSize: '0.9375rem' }} />)}
      </Tabs>
      <Box role="tabpanel" aria-labelledby={`onglet-${onglet}`}>
        {onglet === 'travaux' ? (
          <OngletTravaux donnees={donnees} vuLe={vuLe} onOuvrirSupport={ouvrirSupport} />
        ) : (
          <OngletFlux
            donnees={donnees}
            prochaine={seanceAVenir(cours, aujourdhui())}
            sondages={sondages}
            onRechargerSondages={chargerSondages}
            questionnaires={questionnaires}
            vuLe={vuLe}
            onOuvrirSupport={ouvrirSupport}
            questionsOuvertes={questions}
            questions={avecQuestions && <QuestionsDuCours cours={cours} idGroupe={idGroupe} ouvertes={questions} parametres={parametres} setParametres={setParametres} />}
          />
        )}
      </Box>
    </>
  );
}

function PageCours({ idCours, idGroupe }) {
  const { t } = useTranslation();
  const { donnees, erreur, introuvable, charger, sondages, chargerSondages, questionnaires, vuLe } = useCours(idCours, idGroupe);
  const message = introuvable ? 'introuvable' : erreur ? 'echec' : donnees?.partiel ? 'partiel' : null;
  return (
    <DashboardLayout>
      <CheminCours page={donnees?.cours.nom_cours} />
      {message && (
        <Alert severity={introuvable ? 'info' : 'warning'} sx={{ marginBlockEnd: 2 }} action={introuvable ? null : <Button color="inherit" onClick={charger}>{t('coursEtudiant.reessayer')}</Button>}>
          {t(`coursEtudiant.cours.${message}`)}
        </Alert>
      )}
      {!donnees && !erreur && <Skeleton role="status" aria-label={t('coursEtudiant.cours.chargement')} variant="rounded" height={180} />}
      {donnees && !introuvable && <Contenu donnees={donnees} idGroupe={Number(idGroupe)} sondages={sondages} chargerSondages={chargerSondages} questionnaires={questionnaires} vuLe={vuLe} />}
    </DashboardLayout>
  );
}

export default function CoursEtudiant() {
  const { idCours, idGroupe } = useParams();
  // Un autre cours repart de zéro : ni ses données, ni ses repères ne viennent du précédent
  return <PageCours key={idCours} idCours={idCours} idGroupe={idGroupe} />;
}
