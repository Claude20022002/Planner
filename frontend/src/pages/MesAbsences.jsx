import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Typography } from '@mui/material';
import DashboardLayout from '../components/layouts/DashboardLayout';
import EmptyState from '../design-system/components/EmptyState';
import ListeAbsences from '../components/justificatifs/ListeAbsences';
import ZoneDepot from '../components/justificatifs/ZoneDepot';
import { basculer, cleErreur, dansLOrdre, fonctionFermee, jourAffiche } from '../components/justificatifs/regles';
import { justificatifsAPI } from '../services/justificatifs';
import { useToast } from '../contexts/ToastContext';

/**
 * Mes absences (VSC-03a, lot 3) : l'étudiant qui a un ordinateur voit ses absences et leur état, joint un
 * justificatif (photo ou PDF) pour une ou plusieurs d'entre elles et peut retirer un dépôt qui n'est pas
 * encore traité. Le serveur décide des délais et des droits ; cet écran ne recalcule rien.
 */
export default function MesAbsences() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [absences, setAbsences] = useState(null);
  const [depots, setDepots] = useState([]);
  const [erreur, setErreur] = useState(null);
  const [selection, setSelection] = useState([]);
  const [aRetirer, setARetirer] = useState(null);

  const charger = useCallback(async () => {
    setErreur(null);
    try {
      const [liste, mes] = await Promise.all([justificatifsAPI.mesAbsences(), justificatifsAPI.mesDepots()]);
      setAbsences(liste.data);
      setDepots(mes.data);
    } catch (e) {
      setAbsences(null);
      setErreur(fonctionFermee(e) ? 'fermee' : cleErreur(e));
    }
  }, []);
  useEffect(() => {
    charger();
  }, [charger]);

  const choisies = useMemo(() => dansLOrdre(absences ?? [], selection), [absences, selection]);

  const envoyer = (blob) => justificatifsAPI.deposer(choisies, blob);
  const apresEnvoi = () => {
    setSelection([]);
    toast.success(t('justificatifs.mesAbsences.envoye'));
    charger();
  };
  const retirer = async () => {
    const id = aRetirer;
    setARetirer(null);
    try {
      await justificatifsAPI.retirer(id);
      toast.success(t('justificatifs.mesAbsences.retire'));
    } catch (e) {
      toast.error(t(`justificatifs.erreurs.${cleErreur(e)}`));
    }
    charger();
  };

  return (
    <DashboardLayout>
      <Paper sx={{ p: { xs: 1.5, md: 2 }, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h5" component="h1" sx={{ mb: 0.5 }}>{t('justificatifs.mesAbsences.titre')}</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>{t('justificatifs.mesAbsences.intro')}</Typography>

        {erreur === 'fermee' && <Alert severity="info">{t('justificatifs.fermee')}</Alert>}
        {erreur && erreur !== 'fermee' && (
          <Alert severity="error" action={<Button color="inherit" sx={{ minHeight: 44 }} onClick={charger}>{t('justificatifs.reessayer')}</Button>}>
            {t('justificatifs.mesAbsences.erreur')} {t(`justificatifs.erreurs.${erreur}`)}
          </Alert>
        )}
        {!erreur && absences === null && <Typography role="status">{t('justificatifs.chargement')}</Typography>}
        {absences && absences.length === 0 && <EmptyState title={t('justificatifs.mesAbsences.vide')} />}
        {absences && absences.length > 0 && (
          <Stack spacing={2}>
            <ListeAbsences absences={absences} selection={selection} onBasculer={(id) => setSelection((s) => basculer(s, id))} />
            <Typography role="status" variant="body2">
              {choisies.length ? t('justificatifs.mesAbsences.choisies', { count: choisies.length }) : t('justificatifs.mesAbsences.aucuneChoisie')}
            </Typography>
            <ZoneDepot envoyer={envoyer} onEnvoye={apresEnvoi} desactive={!choisies.length} />
          </Stack>
        )}

        <Typography variant="h6" component="h2" sx={{ mt: 3, mb: 1 }}>{t('justificatifs.mesAbsences.mesJustificatifs')}</Typography>
        {depots.length === 0 && !erreur && absences !== null && <Typography color="text.secondary">{t('justificatifs.mesAbsences.aucunDepot')}</Typography>}
        {depots.map((d) => (
          <Box key={d.id} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', py: 1, borderBottom: 1, borderColor: 'divider' }}>
            <Box sx={{ flex: '1 1 220px' }}>
              <Typography>{t('justificatifs.mesAbsences.depose', { date: jourAffiche(d.depose_le, i18n.language) })} · {t('justificatifs.mesAbsences.absencesCouvertes', { count: d.seances.length })}</Typography>
              {d.statut === 'en_attente' ? (
                <Typography variant="body2" color="text.secondary">{t('justificatifs.etats.enAttente')}</Typography>
              ) : (
                d.seances.map((s) => (
                  <Typography key={s.id_affectation} variant="body2" color="text.secondary">
                    {s.cours}, {jourAffiche(s.date, i18n.language)} : {t(s.accepte ? 'justificatifs.etats.justifiee' : 'justificatifs.etats.refusee')}
                  </Typography>
                ))
              )}
            </Box>
            {d.statut === 'en_attente' && <Button color="error" variant="outlined" sx={{ minHeight: 44 }} onClick={() => setARetirer(d.id)}>{t('justificatifs.mesAbsences.retirer')}</Button>}
          </Box>
        ))}
      </Paper>

      <Dialog open={aRetirer !== null} onClose={() => setARetirer(null)} fullWidth maxWidth="xs">
        <DialogTitle>{t('justificatifs.mesAbsences.retirer')}</DialogTitle>
        <DialogContent><Typography>{t('justificatifs.mesAbsences.confirmerRetrait')}</Typography></DialogContent>
        <DialogActions>
          <Button sx={{ minHeight: 44 }} onClick={() => setARetirer(null)}>{t('justificatifs.mesAbsences.garder')}</Button>
          <Button color="error" variant="contained" sx={{ minHeight: 44 }} onClick={retirer}>{t('justificatifs.mesAbsences.retirer')}</Button>
        </DialogActions>
      </Dialog>
    </DashboardLayout>
  );
}
