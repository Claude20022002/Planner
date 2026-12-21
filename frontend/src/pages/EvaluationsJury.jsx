// Écran de délibération et de publication, accessible aux comptes habilités au jury.
import { Alert } from '@mui/material';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { accesJury } from '../components/evaluations/navigation';
import { semestre } from '../services/evaluations';
import DetailSemestre from '../components/evaluations/DetailSemestre';
import EcranEvaluations from '../components/evaluations/EcranEvaluations';
import JurySemestre from '../components/evaluations/JurySemestre';
import ListeSemestres from '../components/evaluations/ListeSemestres';

const RACINE = '/evaluations/jury';

export default function EvaluationsJury() {
  const { id } = useParams();
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const { user } = useAuth();
  return <EcranEvaluations retour={id && accesJury(user) ? RACINE : null}>
    {!accesJury(user) ? <Alert severity="info">{t('interdit')}</Alert> :
      id ? <DetailSemestre id={id} key={id} rendre={(contexte, relire) => <JurySemestre chemin={semestre(id)}
        contexte={contexte} compte={user} relire={relire} />} /> : <ListeSemestres racine={RACINE} />}
  </EcranEvaluations>;
}
