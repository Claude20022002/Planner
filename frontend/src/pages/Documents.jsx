// Portail des documents délivrés et des demandes, selon les accès du compte.
import { lazy, Suspense, useId, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Box, Skeleton, Tab, Tabs } from '@mui/material';
import PrivateRoute from '../components/common/PrivateRoute';
import DashboardLayout from '../components/layouts/DashboardLayout';
import PageHeader from '../design-system/components/PageHeader';
import { useAuth } from '../contexts/AuthContext';
import useTitreOnglet from '../hooks/useTitreOnglet';
import { aDroit } from '../utils/droits';
import { DROIT_LIRE_ENSEIGNANT, DROIT_TRAITER_ENSEIGNANT } from './documents/reglesEnseignant';

const DocumentsDelivrance = lazy(() => import('./DocumentsDelivrance'));
const DocumentsRegistre = lazy(() => import('./DocumentsRegistre'));
const DocumentsModeles = lazy(() => import('./DocumentsModeles'));
const FileDemandes = lazy(() => import('./documents/FileDemandes'));
const FileDemandesEnseignant = lazy(() => import('./documents/FileDemandesEnseignant'));
const MesDemandes = lazy(() => import('./documents/MesDemandes'));
const MesDemandesEnseignant = lazy(() => import('./documents/MesDemandesEnseignant'));

export const peutLireFileEnseignant = (user) =>
  user?.role === 'admin' || aDroit(user, DROIT_LIRE_ENSEIGNANT) || aDroit(user, DROIT_TRAITER_ENSEIGNANT);

export const peutEntrerDocuments = (user) =>
  ['admin', 'etudiant', 'enseignant'].includes(user?.role)
  || aDroit(user, 'documents.demandes.delivrer')
  || peutLireFileEnseignant(user);

function PortailDocuments() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const prefixe = useId();
  const [parametres] = useSearchParams();
  const [choix, setChoix] = useState(() => parametres.get('onglet'));
  const admin = user?.role === 'admin';
  const etudiant = user?.role === 'etudiant';
  const enseignant = user?.role === 'enseignant';
  const file = aDroit(user, 'documents.demandes.delivrer');
  const fileEnseignant = peutLireFileEnseignant(user);
  useTitreOnglet(t('documents.titre'));

  const onglets = [
    ...(file ? [{ cle: 'demandes', contenu: <FileDemandes admin={admin} /> }] : []),
    ...(fileEnseignant ? [{ cle: 'demandesEnseignant', contenu: <FileDemandesEnseignant /> }] : []),
    ...(etudiant ? [{ cle: 'mesDemandes', contenu: <MesDemandes /> }] : []),
    ...(enseignant ? [{ cle: 'mesDemandes', contenu: <MesDemandesEnseignant /> }] : []),
    ...(admin ? [{ cle: 'delivrer', contenu: <DocumentsDelivrance /> }] : []),
    ...(admin || etudiant ? [{ cle: 'registre', contenu: <DocumentsRegistre admin={admin} /> }] : []),
    ...(admin ? [{ cle: 'modeles', contenu: <DocumentsModeles /> }] : []),
  ];
  const actif = onglets.find(({ cle }) => cle === choix) ?? onglets[0];

  return (
    <DashboardLayout>
      <PageHeader title={t('documents.titre')} />
      {onglets.length > 1 && (
        <Tabs value={actif.cle} onChange={(_, valeur) => setChoix(valeur)} aria-label={t('documents.titre')}
          variant="scrollable" scrollButtons="auto" sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
          {onglets.map(({ cle }) => (
            <Tab key={cle} value={cle} id={prefixe + cle} aria-controls={prefixe + 'panneau'}
              label={t('documents.onglets.' + cle)} />
          ))}
        </Tabs>
      )}
      <Box id={prefixe + 'panneau'} role={onglets.length > 1 ? 'tabpanel' : undefined}
        aria-labelledby={onglets.length > 1 ? prefixe + actif.cle : undefined}>
        <Suspense fallback={<Skeleton height={80} />}>{actif?.contenu}</Suspense>
      </Box>
    </DashboardLayout>
  );
}

export default function Documents() {
  const { user } = useAuth();
  if (!peutEntrerDocuments(user) && user) {
    return (
      <PrivateRoute requiredDroit="documents.demandes.delivrer">
        <PortailDocuments />
      </PrivateRoute>
    );
  }
  return (
    <PrivateRoute>
      <PortailDocuments />
    </PrivateRoute>
  );
}
