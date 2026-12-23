// Rôle : page authentifiée d’impression d’une attestation, à partir des mentions figées (MOB-23, lot 7a).
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Skeleton, Stack, Typography } from '@mui/material';
import PrivateRoute from '../components/common/PrivateRoute';
import DashboardLayout from '../components/layouts/DashboardLayout';
import { documentsAPI } from '../services/api';
import { imprimerDocument } from './DocumentsPdf';
import { LIBELLES_IMPRESSION, documentRevoque, impressionPermise, langueDocument } from './documents/reglesEnseignant';

function Contenu() {
  const { id } = useParams();
  const { t } = useTranslation();
  const [document, setDocument] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [bloque, setBloque] = useState(false);

  useEffect(() => {
    let vivant = true;
    documentsAPI.detail(id).then((doc) => {
      if (vivant) setDocument(doc);
    }).catch((e) => {
      if (vivant) setErreur(e);
    });
    return () => { vivant = false; };
  }, [id]);

  const langue = langueDocument(document?.langue);
  const libelles = LIBELLES_IMPRESSION[langue];
  const revoque = documentRevoque(document);

  async function lancer() {
    setBloque(false);
    try {
      await imprimerDocument(document, libelles);
    } catch (echec) {
      if (echec.message === 'FENETRE_BLOQUEE') setBloque(true);
      else setErreur(echec);
    }
  }

  return (
    <DashboardLayout>
      <Stack spacing={2}>
        <Typography component="h1" variant="h5">{t('documents.enseignant.impressionTitre')}</Typography>
        {!document && !erreur && <Skeleton height={80} />}
        {erreur && <Alert severity="error">{t('documents.demandes.erreurs.INTROUVABLE')}</Alert>}
        {document && <>
          <Typography dir="auto">{document.titre}</Typography>
          {document.texte && <Typography dir="auto" sx={{ whiteSpace: 'pre-line' }}>{document.texte}</Typography>}
          {document.code && <Typography><bdi dir="ltr">{document.code}</bdi></Typography>}
          <Typography>{t('documents.statuts.' + document.statut, document.statut)}</Typography>
          {revoque && <Alert severity="warning">{t('documents.demandes.enseignant.revoque')}</Alert>}
          {bloque && <Alert severity="warning">{t('documents.delivrance.fenetreBloquee')}</Alert>}
          {impressionPermise(document) && (
            <Button variant="contained" onClick={lancer}>{t('documents.delivrance.imprimer')}</Button>
          )}
        </>}
      </Stack>
    </DashboardLayout>
  );
}

export default function ImprimerDocument() {
  return (
    <PrivateRoute>
      <Contenu />
    </PrivateRoute>
  );
}
