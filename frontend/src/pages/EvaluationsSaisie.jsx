// Écran de saisie des évaluations pour les enseignants et intervenants mandatés.
import { Box, Link, Typography } from '@mui/material';
import { Link as LienRoute, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import EcranEvaluations from '../components/evaluations/EcranEvaluations';
import ListeEvaluations from '../components/evaluations/ListeEvaluations';
import SaisieMandat from '../components/evaluations/SaisieMandat';

const RACINE = '/evaluations/saisie';

export default function EvaluationsSaisie() {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const { contexte, id } = useParams();
  return <EcranEvaluations retour={id ? RACINE : null}>
    {id ? <SaisieMandat key={contexte + '/' + id} contexte={contexte} id={id} /> :
      <ListeEvaluations chemin="/mes-mandats" champ="mandats" vide="aucunMandat" rendre={(ligne) => (
        <Box component="li" key={ligne.id_mandat}>
          <Link component={LienRoute} to={RACINE + '/' + ligne.epreuve.module.id_contexte + '/' + ligne.id_mandat}
            sx={{ minBlockSize: 44, display: 'inline-flex', alignItems: 'center', fontWeight: 600 }}>
            <bdi>{ligne.epreuve.libelle}</bdi>
          </Link>
          <Typography><bdi>{ligne.epreuve.module.libelle}</bdi>{' · '}<bdi>{ligne.nom_groupe ?? t('groupeNumero', { numero: ligne.id_groupe })}</bdi></Typography>
        </Box>
      )} />}
  </EcranEvaluations>;
}
