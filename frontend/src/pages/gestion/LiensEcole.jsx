// Liste consultable et panneau d'administration des liens de l'école.
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Link, Pagination, Paper, Stack, Typography } from '@mui/material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { useToast } from '../../contexts/ToastContext';
import { liensBibliothequeApi } from '../../services/liensBibliotheque';
import { normaliserAdresseLien } from '../../../../shared/liensBibliotheque.js';
import FormulaireLienEcole from './FormulaireLienEcole';

const sansImpression = { '@media print': { display: 'none' } };

function LigneLien({ lien, administrer, modifier, changerEtat, occupe }) {
  const { t } = useTranslation();
  const adresse = normaliserAdresseLien(lien.adresse);
  return (
    <Paper component="li" variant="outlined" sx={{ p: 2, breakInside: 'avoid' }}>
      <Stack spacing={0.5}>
        <Typography component="h2" variant="subtitle1">
          {adresse ? <Link href={adresse} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{lien.titre}</Link> : lien.titre}
        </Typography>
        {adresse && <>
          <Typography color="text.secondary" variant="body2" sx={sansImpression}><bdi>{new URL(adresse).host}</bdi></Typography>
          <Typography variant="body2" sx={{ display: 'none', overflowWrap: 'anywhere', '@media print': { display: 'block' } }}><bdi>{adresse}</bdi></Typography>
        </>}
        {lien.description && <Typography variant="body2" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{lien.description}</Typography>}
        {administrer && <>
          <Typography variant="body2" color="text.secondary">
            {t(`liensEcole.publics.${lien.public_vise}`)} · {t(lien.actif ? 'liensEcole.actif' : 'liensEcole.retire')}
          </Typography>
          <Stack direction="row" spacing={1} sx={sansImpression}>
            <Button disabled={occupe} onClick={() => modifier(lien)}>{t('liensEcole.modifier')}</Button>
            <Button disabled={occupe} onClick={() => changerEtat(lien)}>{t(lien.actif ? 'liensEcole.retirer' : 'liensEcole.reactiver')}</Button>
          </Stack>
        </>}
      </Stack>
    </Paper>
  );
}

export default function LiensEcole({ administrer = false }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [liste, setListe] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [edition, setEdition] = useState(null);
  const [retrait, setRetrait] = useState(null);
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    const requete = new AbortController();
    liensBibliothequeApi.liste({ administrer, page, signal: requete.signal })
      .then((resultat) => {
        if (!requete.signal.aborted) {
          setListe(resultat);
          setErreur(null);
        }
      })
      .catch((cause) => {
        if (!requete.signal.aborted) setErreur(cause.status === 503 ? 'fermee' : 'chargementEchoue');
      });
    return () => requete.abort();
  }, [administrer, page, revision]);

  const recharger = () => {
    setListe(null);
    setErreur(null);
    setRevision((valeur) => valeur + 1);
  };
  const ecrire = async (uid, champs) => {
    setOccupe(true);
    try {
      if (uid) await liensBibliothequeApi.modifier(uid, champs);
      else await liensBibliothequeApi.creer(champs);
      setEdition(null);
      setRetrait(null);
      toast.success(t('liensEcole.enregistre'));
      recharger();
    } catch (cause) {
      toast.error(t(`liensEcole.erreurs.${cause.response?.data?.code}`, { defaultValue: t('liensEcole.enregistrementEchoue') }));
    } finally {
      setOccupe(false);
    }
  };

  return (
    <DashboardLayout>
      <Stack spacing={2.5}>
        <Stack component="header" spacing={1} direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }}>
          <Typography component="h1" variant="h4">{t(administrer ? 'liensEcole.gestion' : 'liensEcole.titre')}</Typography>
          {administrer && !erreur && liste && <Button variant="contained" sx={sansImpression} onClick={() => setEdition({})}>{t('liensEcole.ajouter')}</Button>}
        </Stack>
        {erreur && <Alert severity="warning" action={<Button color="inherit" onClick={recharger}>{t('liensEcole.reessayer')}</Button>}>{t(`liensEcole.${erreur}`)}</Alert>}
        {!erreur && !liste && <CircularProgress size={26} aria-label={t('liensEcole.chargement')} />}
        {!erreur && liste && <>
          {!liste.data.length && <Typography color="text.secondary">{t('liensEcole.vide')}</Typography>}
          <Stack component="ul" spacing={1} sx={{ listStyle: 'none', pl: 0, my: 0 }}>
            {liste.data.map((lien) => <LigneLien key={lien.uid} lien={lien} administrer={administrer} modifier={setEdition} occupe={occupe}
              changerEtat={(cible) => cible.actif ? setRetrait(cible) : ecrire(cible.uid, { actif: true })} />)}
          </Stack>
          {liste.pagination.totalPages > 1 && <Box sx={sansImpression}>
            <Pagination count={liste.pagination.totalPages} page={page} aria-label={t('liensEcole.pages')}
              getItemAriaLabel={(type, numero) => t(`liensEcole.pagination.${type}`, { numero })}
              onChange={(_, numero) => { setPage(numero); setListe(null); }} />
          </Box>}
        </>}
      </Stack>
      {edition && <FormulaireLienEcole lien={edition} occupé={occupe} fermer={() => setEdition(null)} enregistrer={ecrire} />}
      <Dialog open={Boolean(retrait)} onClose={occupe ? undefined : () => setRetrait(null)} aria-labelledby="titre-retrait-lien">
        <DialogTitle id="titre-retrait-lien">{t('liensEcole.retirer')}</DialogTitle>
        <DialogContent>{t('liensEcole.confirmerRetrait', { titre: retrait?.titre ?? '' })}</DialogContent>
        <DialogActions>
          <Button autoFocus disabled={occupe} onClick={() => setRetrait(null)}>{t('liensEcole.annuler')}</Button>
          <Button disabled={occupe} onClick={() => ecrire(retrait.uid, { actif: false })}>{t('liensEcole.retirer')}</Button>
        </DialogActions>
      </Dialog>
    </DashboardLayout>
  );
}
