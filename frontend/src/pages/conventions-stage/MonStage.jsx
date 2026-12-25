// Rôle : ouvrir la fiche Mon stage et les onglets disponibles pour le lecteur.
import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogContent, DialogTitle, IconButton, Stack, Tab, Tabs, Typography,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { monStageAPI } from '../../services/monStage';
import DeclarationStage from './DeclarationStage';
import DepotsStage from './DepotsStage';
import EchangesStage from './EchangesStage';
import SuiviResumeStage from './SuiviResumeStage';
import { cible } from './modeleMonStage';

/** Fiche Mon stage : Déclaration, Suivi, Dépôts et fil, selon les capacités renvoyées par le serveur. */
export default function MonStage({ convention, estEtudiant, onFermer }) {
  const { t } = useTranslation();
  const [fiche, setFiche] = useState(null);
  const [etat, setEtat] = useState('chargement');
  const [onglet, setOnglet] = useState('declaration');
  const [reseau, setReseau] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));

  const charger = useCallback(async () => {
    setEtat('chargement');
    try {
      setFiche(await monStageAPI.lire(convention.id));
      setEtat('pret');
    } catch {
      setEtat('erreur');
    }
  }, [convention.id]);

  useEffect(() => {
    charger();
  }, [charger]);

  useEffect(() => {
    const maj = () => setReseau(navigator.onLine);
    window.addEventListener('online', maj);
    window.addEventListener('offline', maj);
    return () => {
      window.removeEventListener('online', maj);
      window.removeEventListener('offline', maj);
    };
  }, []);

  const onglets = [
    { id: 'declaration', label: t('monStage.declaration') },
    ...(fiche?.suivi_ouvert ? [{ id: 'suivi', label: t('monStage.suivi') }, { id: 'depots', label: t('monStage.depots') }] : []),
    ...(fiche?.capacites?.echanger ? [{ id: 'echanges', label: t('monStage.echanges') }] : []),
  ];

  return (
    <Dialog open onClose={onFermer} fullWidth maxWidth="md" aria-labelledby="mon-stage-titre">
      <DialogTitle id="mon-stage-titre" component="h2" sx={{ pe: 7 }}>
        {t('monStage.titre')}
      </DialogTitle>
      <IconButton aria-label={t('monStage.fermer')} onClick={onFermer} sx={{ position: 'absolute', insetInlineEnd: 8, top: 8, ...cible }}>
        <Close />
      </IconButton>
      <DialogContent dividers>
        {!reseau ? <Alert severity="warning" sx={{ mb: 2 }}>{t('monStage.horsLigne')}</Alert> : null}
        {etat === 'chargement' && !fiche ? (
          <Stack direction="row" spacing={1.5} alignItems="center" role="status">
            <CircularProgress size={20} />
            <Typography variant="body2">{t('monStage.chargement')}</Typography>
          </Stack>
        ) : null}
        {etat === 'erreur' ? (
          <Alert severity="error" action={<Button color="inherit" onClick={charger} sx={cible}>{t('monStage.reessayer')}</Button>}>
            {t('monStage.erreur')}
          </Alert>
        ) : null}
        {fiche ? (
          <Stack spacing={2}>
            <Tabs value={onglet} onChange={(_, valeur) => setOnglet(valeur)} aria-label={t('monStage.onglets')} variant="scrollable">
              {onglets.map((item) => (
                <Tab key={item.id} value={item.id} label={item.label} sx={cible} />
              ))}
            </Tabs>
            <Box role="tabpanel">
              {onglet === 'declaration' ? <DeclarationStage convention={convention} fiche={fiche} estEtudiant={estEtudiant} /> : null}
              {onglet === 'suivi' ? <SuiviResumeStage id={convention.id} /> : null}
              {onglet === 'depots' ? (
                <DepotsStage id={convention.id} fiche={fiche} onMaj={(maj) => setFiche((actuelle) => ({ ...actuelle, ...maj }))} />
              ) : null}
              {onglet === 'echanges' ? <EchangesStage id={convention.id} capacites={fiche.capacites} /> : null}
            </Box>
            <Button variant="outlined" sx={cible} onClick={() => window.print()}>{t('monStage.imprimer')}</Button>
          </Stack>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
