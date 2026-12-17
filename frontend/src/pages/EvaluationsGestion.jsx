// Écran de gestion du semestre et de correction pour la scolarité.
import { Stack } from '@mui/material';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { aDroit } from '../utils/droits';
import { semestre } from '../services/evaluations';
import DetailSemestre from '../components/evaluations/DetailSemestre';
import EcranEvaluations from '../components/evaluations/EcranEvaluations';
import EffectifSemestre from '../components/evaluations/EffectifSemestre';
import ListeSemestres from '../components/evaluations/ListeSemestres';
import MotifRevision from '../components/evaluations/MotifRevision';

const RACINE = '/evaluations/gestion';

export default function EvaluationsGestion() {
  const { id } = useParams();
  const { user } = useAuth();
  return <EcranEvaluations retour={id ? RACINE : null}>
    {id ? <DetailSemestre key={id} id={id} rendre={(contexte, relire) => <Stack spacing={3}>
      <EffectifSemestre chemin={semestre(id)} contexte={contexte} peutEcrire={aDroit(user, 'notes.effectif.ecrire')}
        peutDelivrer={aDroit(user, 'notes.releve.delivrer')} relire={relire} />
      {contexte.etat === 'publie' && aDroit(user, 'notes.correction.ouvrir') && <MotifRevision
        chemin={semestre(id)} commande="correction" titre="ouvrirCorrection" revision={contexte.revision} relire={relire} />}
    </Stack>} /> : <ListeSemestres racine={RACINE} />}
  </EcranEvaluations>;
}
