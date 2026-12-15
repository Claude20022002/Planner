import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import EmptyState from '../../design-system/components/EmptyState';
import DialogueDecision from '../../components/justificatifs/DialogueDecision';
import ApercuFichier from '../../components/justificatifs/ApercuFichier';
import { cleErreur, fonctionFermee, jourAffiche, poidsLisible } from '../../components/justificatifs/regles';
import { justificatifsAPI } from '../../services/justificatifs';
import { useToast } from '../../contexts/ToastContext';

/**
 * File de la scolarité (VSC-03a, lot 3) : les justificatifs déposés par les étudiants, du plus ancien au plus
 * récent. La scolarité ouvre le fichier, accepte ou refuse chaque absence, avec un seul motif pour les refus.
 * Le serveur contrôle le droit (`justificatifs.traiter`) : ni la direction ni l'enseignant ne lisent un fichier.
 */
export default function Justificatifs() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [statut, setStatut] = useState('en_attente');
  const [file, setFile] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [ouvert, setOuvert] = useState(null);
  const unites = { ko: t('justificatifs.ko'), mo: t('justificatifs.mo') };

  const charger = useCallback(async () => {
    setErreur(null);
    setFile(null);
    try {
      setFile(await justificatifsAPI.file(statut));
    } catch (e) {
      setErreur(fonctionFermee(e) ? 'fermee' : cleErreur(e));
    }
  }, [statut]);
  useEffect(() => {
    charger();
  }, [charger]);

  const nom = (d) => [d.etudiant?.nom, d.etudiant?.prenom].filter(Boolean).join(' ');
  const apresDecision = () => {
    setOuvert(null);
    toast.success(t('justificatifs.scolarite.enregistree'));
    charger();
  };

  return (
    <DashboardLayout>
      <Paper sx={{ p: { xs: 1.5, md: 2 }, border: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
          <Typography variant="h5" component="h1">{t('justificatifs.scolarite.titre')}</Typography>
          <Button component={RouterLink} to="/gestion/justificatifs/guichet" variant="outlined" sx={{ minHeight: 44 }}>{t('justificatifs.scolarite.guichet')}</Button>
        </Stack>
        <Typography color="text.secondary" sx={{ mb: 1 }}>{t('justificatifs.scolarite.intro')}</Typography>
        <Tabs value={statut} onChange={(_, v) => setStatut(v)} sx={{ mb: 1 }} aria-label={t('justificatifs.scolarite.titre')}>
          <Tab value="en_attente" label={t('justificatifs.scolarite.aTraiter')} />
          <Tab value="traite" label={t('justificatifs.scolarite.traites')} />
        </Tabs>

        {erreur === 'fermee' && <Alert severity="info">{t('justificatifs.fermee')}</Alert>}
        {erreur && erreur !== 'fermee' && (
          <Alert severity="error" action={<Button color="inherit" sx={{ minHeight: 44 }} onClick={charger}>{t('justificatifs.reessayer')}</Button>}>
            {t('justificatifs.scolarite.erreur')} {t(`justificatifs.erreurs.${erreur}`)}
          </Alert>
        )}
        {!erreur && file === null && <Typography role="status">{t('justificatifs.chargement')}</Typography>}
        {file && statut === 'en_attente' && file.total > 0 && <Typography role="status" sx={{ mb: 1 }}>{t('justificatifs.scolarite.nombre', { count: file.total })}</Typography>}
        {file && file.data.length === 0 && <EmptyState title={t(statut === 'en_attente' ? 'justificatifs.scolarite.aucunATraiter' : 'justificatifs.scolarite.aucunTraite')} />}
        {file?.data.map((d) => (
          <Box key={d.id} sx={{ py: 1.25, borderBottom: 1, borderColor: 'divider' }}>
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              <Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
                <Typography sx={{ fontWeight: 500 }}>{nom(d)}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('justificatifs.scolarite.depose', { date: jourAffiche(d.depose_le, i18n.language) })} · {t('justificatifs.mesAbsences.absencesCouvertes', { count: d.seances.length })}
                  {d.fichier_present ? ` · ${poidsLisible(d.taille, unites)}` : ''}
                </Typography>
              </Box>
              {statut === 'en_attente' && <Button variant="contained" sx={{ minHeight: 44 }} onClick={() => setOuvert(d)}>{t('justificatifs.scolarite.ouvrir')}</Button>}
            </Stack>
            {statut === 'traite' && (
              <Box sx={{ mt: 0.5 }}>
                {d.seances.map((s) => (
                  <Typography key={s.id_affectation} variant="body2">
                    {s.cours}, {jourAffiche(s.date, i18n.language)} : {t(s.accepte ? 'justificatifs.scolarite.acceptee' : 'justificatifs.scolarite.refusee')}
                  </Typography>
                ))}
                {d.motif_refus && <Typography variant="body2" color="text.secondary">{t('justificatifs.scolarite.motifDuRefus', { motif: d.motif_refus })}</Typography>}
                {d.fichier_present && <Box sx={{ mt: 1 }}><ApercuFichier id={d.id} /></Box>}
              </Box>
            )}
          </Box>
        ))}
      </Paper>
      {ouvert && <DialogueDecision depot={ouvert} nomEtudiant={nom(ouvert)} onFerme={() => setOuvert(null)} onDecide={apresDecision} />}
    </DashboardLayout>
  );
}
