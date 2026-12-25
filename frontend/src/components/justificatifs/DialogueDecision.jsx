/**
 * Décision de la scolarité sur un dépôt (VSC-03a, lot 3) : le fichier, une case par absence (cochées par
 * défaut), un seul motif pour celles qui sont refusées (obligatoire, 300 caractères, aucun détail de santé).
 * Après un refus du serveur, la saisie est gardée. Un second membre de la scolarité qui décide en même temps
 * reçoit un message clair (409).
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, TextField, Typography } from '@mui/material';
import ApercuFichier from './ApercuFichier';
import { MOTIF_MAX, cleErreur, cochesParDefaut, corpsDecision, jourAffiche, motifRequis, verifierDecision } from './regles';
import { justificatifsAPI } from '../../services/justificatifs';

export default function DialogueDecision({ depot, nomEtudiant, onFerme, onDecide }) {
  const { t, i18n } = useTranslation();
  const [coches, setCoches] = useState(() => cochesParDefaut(depot));
  const [motif, setMotif] = useState('');
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  const basculer = (id) => setCoches((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const valider = async () => {
    const probleme = verifierDecision(coches, motif, depot);
    setErreur(probleme);
    if (probleme) return;
    setEnvoi(true);
    try {
      await justificatifsAPI.decider(depot.id, corpsDecision(coches, motif, depot));
      onDecide();
    } catch (e) {
      setErreur(cleErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Dialog open onClose={envoi ? undefined : onFerme} fullWidth maxWidth="sm" aria-labelledby="titre-decision">
      <DialogTitle id="titre-decision">{nomEtudiant ? `${t('justificatifs.scolarite.decision')} · ${nomEtudiant}` : t('justificatifs.scolarite.decision')}</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2 }}>
        {depot.fichier_present ? <ApercuFichier id={depot.id} /> : <Typography role="status">{t('justificatifs.erreurs.fichierEfface')}</Typography>}
        <Box role="group" aria-label={t('justificatifs.scolarite.decision')}>
          {depot.seances.map((s) => (
            <FormControlLabel
              key={s.id_affectation}
              sx={{ display: 'flex', mx: 0 }}
              control={<Checkbox checked={coches.includes(s.id_affectation)} onChange={() => basculer(s.id_affectation)} sx={{ p: 1.25 }} />}
              label={t('justificatifs.scolarite.accepter', { cours: s.cours, date: jourAffiche(s.date, i18n.language) })}
            />
          ))}
        </Box>
        <TextField
          label={t('justificatifs.scolarite.motif')}
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
          required={motifRequis(coches, depot)}
          multiline
          minRows={2}
          helperText={`${t('justificatifs.scolarite.motifAide')} ${t('justificatifs.scolarite.motifCompteur', { n: motif.length, max: MOTIF_MAX })}`}
          slotProps={{ htmlInput: { dir: 'auto' } }}
        />
        {erreur && <Typography role="alert" color="error">{t(`justificatifs.erreurs.${erreur}`)}</Typography>}
      </DialogContent>
      <DialogActions>
        <Button sx={{ minHeight: 44 }} onClick={onFerme} disabled={envoi}>{t('justificatifs.annuler')}</Button>
        <Button variant="contained" sx={{ minHeight: 44 }} onClick={valider} disabled={envoi}>{t('justificatifs.scolarite.valider')}</Button>
      </DialogActions>
    </Dialog>
  );
}
