// Vue étudiante des seuls résultats de semestre publiés pour le compte connecté.
import { useCallback } from 'react';
import { Stack, Typography } from '@mui/material';
import { useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { lireEvaluation } from '../services/evaluations';
import useLecture from '../components/projets-filiere/useLecture';
import EcranEvaluations from '../components/evaluations/EcranEvaluations';
import EtatLecture from '../components/evaluations/EtatLecture';
import LignesResultat from '../components/evaluations/LignesResultat';
import ListeNotesEtudiant from '../components/evaluations/ListeNotesEtudiant';
import { dateLocale } from '../components/evaluations/modele';

const RACINE = '/mes-resultats';

function PublicationEtudiante({ id }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const charger = useCallback((signal) => lireEvaluation('/mes-publications/' + id, signal), [id]);
  const lecture = useLecture(charger);
  const resultat = lecture.donnees;
  if (!resultat) return <EtatLecture lecture={lecture} />;
  return <Stack spacing={2}>
    <Typography component="h2" variant="h5">{t('semestreEtudiant', { semestre: resultat.semestre_cursus, niveau: resultat.niveau })}</Typography>
    <Typography>{t('publieLe', { date: dateLocale(resultat.publie_le, i18n.language) })}</Typography>
    <Typography sx={{ fontWeight: 600 }}>{t('decisionValeur', { decision: t('etat.' + resultat.decision) })}</Typography>
    <LignesResultat resultat={resultat} />
  </Stack>;
}

export default function MesResultats() {
  const { id } = useParams();
  const { search } = useLocation();
  const { user } = useAuth();
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  return <EcranEvaluations retour={id ? RACINE + search : null}>
    <Typography component="h1" variant="h5">{t('titreResultats')}</Typography>
    {id ? <PublicationEtudiante key={user.id_user + '/' + id} id={id} /> : <ListeNotesEtudiant key={user.id_user} racine={RACINE} />}
  </EcranEvaluations>;
}
