// Réglage de la formation des équipes par l'encadrant assigné.
import { useState } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { projetsFiliere } from '../../services/api';
import { ChampProjet } from './ChampsProjet';
import { cible, erreurLivrable, jalonsAvecLivrable } from './modeleLivrables';

export default function ReglagesEquipes({ projet, actualiser }) {
  const { t } = useTranslation();
  const { taille_equipe, date_limite_equipes } = projet.livrables;
  const [taille, setTaille] = useState(taille_equipe ?? '');
  const [date, setDate] = useState(date_limite_equipes ?? '');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [statut, setStatut] = useState(false);
  const premiere = jalonsAvecLivrable(projet.jalons)[0]?.date_jalon;
  const modifie = Number(taille) !== (taille_equipe ?? 0) || date !== (date_limite_equipes ?? '');
  const sauver = async (event) => {
    event.preventDefault();
    if (envoi || !premiere) return;
    setEnvoi(true);
    setErreur(null);
    try {
      actualiser(await projetsFiliere.configurerLivrables(projet.id_projet, { taille_equipe: Number(taille), date_limite_equipes: date }));
      setStatut(true);
    } catch (e) {
      setErreur(erreurLivrable(e, 'reglages'));
    } finally {
      setEnvoi(false);
    }
  };
  return <Stack component="form" spacing={1} onSubmit={sauver}>
    <Typography component="h4" variant="h6">{t('projetsFiliere.formationEquipes')}</Typography>
    {!premiere && <Alert severity="info">{t('projetsFiliere.attenteJalonLivrable')}</Alert>}
    <ChampProjet nom="tailleEquipe" type="number" bornes={{ min: 1, max: 2147483647, step: 1 }}
      required value={taille} disabled={envoi} onChange={(e) => { setTaille(e.target.value); setErreur(null); setStatut(false); }} />
    <ChampProjet nom="dateEquipes" type="date" bornes={{ max: premiere }} required
      value={date} disabled={envoi} onChange={(e) => { setDate(e.target.value); setErreur(null); setStatut(false); }}
      message={erreur === 'reglagesInvalides' ? erreur : null} />
    {erreur && erreur !== 'reglagesInvalides' && <Alert severity="error">{t(`projetsFiliere.${erreur}`)}</Alert>}
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      <Button variant="contained" type="submit" sx={cible} disabled={!premiere || !modifie || envoi}>{t(envoi ? 'projetsFiliere.envoi' : 'projetsFiliere.enregistrerEquipes')}</Button>
      {modifie && <Button sx={cible} disabled={envoi} onClick={() => { setTaille(taille_equipe ?? ''); setDate(date_limite_equipes ?? ''); setErreur(null); }}>{t('projetsFiliere.annuler')}</Button>}
    </Stack>
    <Box role="status">{statut && t('projetsFiliere.reglagesEnregistres')}</Box>
  </Stack>;
}
