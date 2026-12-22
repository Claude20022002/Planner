// Le gestionnaire règle les attentes sur les jalons déjà enregistrés.
import { useId, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { projetsFiliere } from '../../services/api';
import { ChampProjet } from './ChampsProjet';
import { choixLivrables, cible, corpsConfiguration, erreurLivrable, MODES, TYPES } from './modeleLivrables';

export default function ConfigurationLivrables({ projet, fermer, terminer }) {
  const { t } = useTranslation();
  const titre = useId();
  const [mode, setMode] = useState(projet.livrables?.mode_livrable ?? '');
  const [attentes, setAttentes] = useState(() => Object.fromEntries(projet.jalons.map((j) => [j.id_jalon, j.type_livrable ?? ''])));
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState(null);
  const suivi = projet.livrables?.suivi;
  const modeFige = Boolean(suivi?.equipes || suivi?.rendus);
  const sauver = async (event) => {
    event.preventDefault();
    if (envoi) return;
    if (mode === 'groupe' && !projet.encadrant_principal) {
      setErreur('modeEncadrant');
      return;
    }
    setEnvoi(true);
    setErreur(null);
    try {
      terminer(await projetsFiliere.configurerLivrables(projet.id_projet, corpsConfiguration(mode, attentes)));
    } catch (e) {
      setErreur(erreurLivrable(e, 'configuration'));
    } finally {
      setEnvoi(false);
    }
  };

  return <Dialog open onClose={envoi ? undefined : fermer} aria-labelledby={titre} fullWidth maxWidth="sm">
    <DialogTitle id={titre}>{t('projetsFiliere.configurerLivrables')}</DialogTitle>
    <Stack component="form" onSubmit={sauver} sx={{ minBlockSize: 0 }}>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ '& .MuiFormHelperText-root.Mui-disabled': { color: 'text.primary' } }}>
          {erreur && <Alert severity="error">{t(`projetsFiliere.${erreur}`)}</Alert>}
          <ChampProjet nom="modeLivrable" value={mode} options={choixLivrables(t, MODES, 'mode')}
            onChange={(event) => { setMode(event.target.value); setErreur(null); }} disabled={envoi || modeFige}
            message={erreur === 'modeEncadrant' ? erreur : null}
            {...(modeFige && { helperText: t('projetsFiliere.modeFige') })} />
          {mode && projet.jalons.map((jalon) => <ChampProjet key={jalon.id_jalon} nom="livrableAttendu"
            label={<>{t('projetsFiliere.livrableAttendu')} · <bdi>{jalon.titre}</bdi></>}
            options={choixLivrables(t, TYPES, 'type')} value={attentes[jalon.id_jalon]} disabled={envoi}
            onChange={(event) => { setAttentes({ ...attentes, [jalon.id_jalon]: event.target.value }); setErreur(null); }} />)}
          {!projet.jalons.length && <Alert severity="info">{t('projetsFiliere.jalonsPourLivrables')}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap' }}>
        <Button sx={cible} disabled={envoi} onClick={fermer}>{t('projetsFiliere.annuler')}</Button>
        <Button sx={cible} disabled={envoi} variant="contained" type="submit">{t(envoi ? 'projetsFiliere.envoi' : 'projetsFiliere.enregistrerLivrables')}</Button>
      </DialogActions>
    </Stack>
  </Dialog>;
}
