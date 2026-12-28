/**
 * « À faire » (COU-16, lot 3) : mes devoirs de tous les cours, en retard, à rendre, rendus. C'est la seule liste des
 * devoirs de l'étudiant sur le site ; la fiche du devoir reste le seul lieu de dépôt.
 */
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Skeleton } from '@mui/material';
import DashboardLayout from '../components/layouts/DashboardLayout';
import PageHeader from '../design-system/components/PageHeader';
import EmptyState from '../design-system/components/EmptyState';
import CheminCours from '../components/coursEtudiant/CheminCours';
import { LigneDevoir } from '../components/coursEtudiant/lignesTravail';
import Partie from '../components/coursEtudiant/Partie';
import Pastille from '../components/coursEtudiant/Pastille';
import { useAFaire } from '../hooks/useCoursEtudiant';
import { classerAFaire } from '../../../shared/cours/flux.js';

const GROUPES = ['enRetard', 'aRendre', 'rendus'];

export default function AFaire() {
  const { t } = useTranslation();
  const { donnees, erreur, charger } = useAFaire();
  if (donnees && !donnees.actif) return <Navigate to="/mes-cours" replace />;

  const groupes = classerAFaire(donnees?.devoirs);
  return (
    <DashboardLayout>
      <CheminCours page={t('coursEtudiant.aFaire.titre')} />
      <PageHeader title={t('coursEtudiant.aFaire.titre')} />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>
        {erreur && (
          <Alert severity="warning" action={<Button color="inherit" onClick={charger}>{t('coursEtudiant.reessayer')}</Button>}>
            {t('coursEtudiant.aFaire.echec')}
          </Alert>
        )}
        {!donnees && !erreur && <Skeleton role="status" aria-label={t('coursEtudiant.aFaire.chargement')} variant="rounded" height={120} />}
        {donnees?.devoirs.length === 0 && <EmptyState title={t('coursEtudiant.aFaire.vide')} description={t('coursEtudiant.aFaire.videAide')} />}
        {GROUPES.filter((cle) => groupes[cle].length).map((cle) => (
          <Partie key={cle} titre={t(`coursEtudiant.aFaire.${cle}`)}>
            {groupes[cle].map((d) => <LigneDevoir key={d.id} devoir={d} tete={<Pastille cours={d} />} details={[d.nom_cours]} etatADroite />)}
          </Partie>
        ))}
      </Box>
    </DashboardLayout>
  );
}
