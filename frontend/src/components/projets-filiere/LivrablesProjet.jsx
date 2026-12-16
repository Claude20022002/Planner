// Assemble les panneaux selon les capacités calculées par le serveur.
import { useId, useState } from 'react';
import { Box, Divider, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import DepotLivrable from './DepotLivrable';
import { MonEquipeProjet } from './EquipeProjet';
import { cible, jalonsAvecLivrable } from './modeleLivrables';
import { dateCivile } from './modeleProjet';
import ReglagesEquipes from './ReglagesEquipes';
import SuiviLivrables from './SuiviLivrables';

function JalonEtudiant({ id, jalon, equipe }) {
  const { i18n } = useTranslation();
  const [consulte, setConsulte] = useState(false);
  return <Box component="details" onToggle={(event) => { if (event.currentTarget.open) setConsulte(true); }}>
    <Box component="summary" sx={{ ...cible, cursor: 'pointer', alignContent: 'center' }}>
      <bdi>{jalon.titre}</bdi>{' · '}{dateCivile(jalon.date_jalon, i18n.language)}
    </Box>
    {consulte && <DepotLivrable key={equipe} id={id} jalon={jalon} />}
  </Box>;
}

export default function LivrablesProjet({ projet, actualiser }) {
  const { t, i18n } = useTranslation();
  const titre = useId();
  const { livrables, id_projet: id } = projet;
  const { capacites, date_cloture, mode_livrable, suivi } = livrables;
  const [equipe, setEquipe] = useState(livrables.id_equipe ?? null);
  const jalons = jalonsAvecLivrable(projet.jalons);
  return <Stack component="section" aria-labelledby={titre} spacing={2} divider={<Divider />}>
    <Box>
      <Typography id={titre} component="h3" variant="h6">{t('projetsFiliere.livrables')}</Typography>
      <Typography>{t(`projetsFiliere.mode_${mode_livrable}`)}</Typography>
      {date_cloture && <Typography>{t('projetsFiliere.clotureRendus', { date: dateCivile(date_cloture, i18n.language) })}</Typography>}
      {suivi && <Typography>{t('projetsFiliere.totauxLivrables', suivi)}</Typography>}
    </Box>
    {capacites.regler_equipes && <ReglagesEquipes projet={projet} actualiser={actualiser} />}
    {capacites.suivre_rendus && <SuiviLivrables projet={projet} jalons={jalons} />}
    {capacites.etudiant_cible && mode_livrable === 'groupe' && <MonEquipeProjet projet={projet} surEquipe={setEquipe} />}
    {capacites.etudiant_cible && <Stack spacing={1}>
      <Typography component="h4" variant="h6">{t('projetsFiliere.mesRendus')}</Typography>
      {jalons.length ? jalons.map((jalon) => <JalonEtudiant key={`${jalon.id_jalon}-${jalon.type_livrable}`} id={id} jalon={jalon} equipe={equipe} />)
        : <Typography>{t('projetsFiliere.aucunJalonLivrable')}</Typography>}
    </Stack>}
  </Stack>;
}
