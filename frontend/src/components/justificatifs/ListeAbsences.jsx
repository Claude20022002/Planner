/**
 * Liste des absences d'un étudiant (VSC-03a, lot 3), avec leur état. Les cases ne s'offrent que pour les
 * absences que le serveur dit déposables ; sans `onBasculer`, la liste est en lecture seule. Elle sert à
 * l'étudiant (« Mes absences ») et à la scolarité (guichet) : le calcul est celui du serveur dans les deux cas.
 */
import { useTranslation } from 'react-i18next';
import { Box, Checkbox, List, ListItem, Stack, Typography } from '@mui/material';
import PastilleEtat from './PastilleEtat';
import { cochable, jourAffiche } from './regles';

export default function ListeAbsences({ absences, selection = [], onBasculer, aide = true }) {
  const { t, i18n } = useTranslation();
  return (
    <List disablePadding aria-label={t('justificatifs.mesAbsences.titre')}>
      {absences.map((a) => {
        const date = jourAffiche(a.date, i18n.language);
        const libelle = `${a.cours}, ${date}`;
        return (
          <ListItem key={a.id_affectation} disablePadding sx={{ py: 0.75, gap: 1, flexWrap: 'wrap', borderBottom: 1, borderColor: 'divider', alignItems: 'flex-start' }}>
            {onBasculer && (
              <Checkbox
                checked={selection.includes(a.id_affectation)}
                disabled={!cochable(a)}
                onChange={() => onBasculer(a.id_affectation)}
                slotProps={{ input: { 'aria-label': libelle } }}
                sx={{ p: 1.25 }}
              />
            )}
            <Box sx={{ flex: '1 1 200px', minWidth: 0 }}>
              <Typography sx={{ fontWeight: 500 }}>{a.cours}</Typography>
              <Typography variant="body2" color="text.secondary">
                {date} · {a.heure_debut}–{a.heure_fin}
              </Typography>
              {aide && a.etat === 'refusee' && a.motif_refus && (
                <Typography variant="body2" sx={{ mt: 0.5 }}>{t('justificatifs.mesAbsences.motif', { motif: a.motif_refus })}</Typography>
              )}
              {aide && cochable(a) && a.peut_deposer_jusqu_au && (
                <Typography variant="caption" color="text.secondary">{t('justificatifs.mesAbsences.jusquau', { date: jourAffiche(a.peut_deposer_jusqu_au, i18n.language) })}</Typography>
              )}
              {aide && a.etat === 'delai_depasse' && <Typography variant="caption" color="text.secondary">{t('justificatifs.mesAbsences.delaiDepasse')}</Typography>}
            </Box>
            <Stack sx={{ pt: 0.75 }}>
              <PastilleEtat absence={a} />
            </Stack>
          </ListItem>
        );
      })}
    </List>
  );
}
