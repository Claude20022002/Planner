/** Comparaison des choix locaux et de la liste officielle relue à la demande. */
import { Alert, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function ComparaisonAppel({ donnees, officiel }) {
  const { t } = useTranslation();
  const eleves = new Map(donnees.attendus.map((e) => [e.id_user, { ...e, local: donnees.choix[e.id_user]?.statut }]));
  for (const e of officiel.etudiants) {
    eleves.set(e.id_user, { ...eleves.get(e.id_user), ...e, officiel: e.statut ?? 'absent' });
  }
  const ecarts = [...eleves.values()].filter((e) => e.local !== e.officiel);
  if (!ecarts.length) return <Alert severity="info">{t('appelHorsLigne.aucuneDifference')}</Alert>;

  return (
    <>
      <Typography variant="h6" component="h3" id="ecarts-appel">{t('appelHorsLigne.differences')}</Typography>
      <Table size="small" aria-labelledby="ecarts-appel">
        <TableHead><TableRow>
          <TableCell />
          <TableCell>{t('appelHorsLigne.votreChoix')}</TableCell>
          <TableCell>{t('appelHorsLigne.statutOfficiel')}</TableCell>
        </TableRow></TableHead>
        <TableBody>
          {ecarts.map((e) => (
            <TableRow key={e.id_user}>
              <TableCell component="th" scope="row">{e.prenom} {e.nom}</TableCell>
              <TableCell>{t(`appelHorsLigne.${e.local ?? 'horsListe'}`)}</TableCell>
              <TableCell>{t(`appelHorsLigne.${e.officiel ?? 'horsListe'}`)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}
