import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Tab, Tabs } from '@mui/material';
import DashboardLayout from '../components/layouts/DashboardLayout';
import PageHeader from '../design-system/components/PageHeader';
import { useAuth } from '../contexts/AuthContext';
import useTitreOnglet from '../hooks/useTitreOnglet';
import DocumentsDelivrance from './DocumentsDelivrance';
import DocumentsRegistre from './DocumentsRegistre';
import DocumentsModeles from './DocumentsModeles';

/**
 * Documents vérifiables (DOC-01), /documents. L'administration délivre, relit le registre et écrit
 * les modèles ; l'étudiant retrouve ses documents et les réimprime. La vérification publique est
 * une page à part, sans compte : /verifier-document (DocumentsVerifier).
 */
export default function Documents() {
  const { t } = useTranslation();
  const { user } = useAuth();
  useTitreOnglet(t('documents.titre'));
  const admin = user?.role === 'admin';
  const etudiant = user?.role === 'etudiant';
  const [onglet, setOnglet] = useState('delivrer');

  return (
    <DashboardLayout>
      <PageHeader
        title={t('documents.titre')}
        subtitle={etudiant ? t('documents.sousTitreEtudiant') : t('documents.sousTitre')}
      />

      {!admin && !etudiant && <Alert severity="info">{t('documents.reserve')}</Alert>}

      {admin && (
        <>
          <Tabs value={onglet} onChange={(_, valeur) => setOnglet(valeur)} sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
            <Tab value="delivrer" label={t('documents.onglets.delivrer')} />
            <Tab value="registre" label={t('documents.onglets.registre')} />
            <Tab value="modeles" label={t('documents.onglets.modeles')} />
          </Tabs>
          <Box>{onglet === 'delivrer' && <DocumentsDelivrance />}</Box>
          <Box>{onglet === 'registre' && <DocumentsRegistre admin />}</Box>
          <Box>{onglet === 'modeles' && <DocumentsModeles />}</Box>
        </>
      )}

      {etudiant && <DocumentsRegistre />}
    </DashboardLayout>
  );
}
