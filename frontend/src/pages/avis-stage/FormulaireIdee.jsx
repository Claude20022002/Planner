import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../contexts/ToastContext';
import { filiereAPI, ideeProjetAPI } from '../../services/api';

const DIFFICULTES = ['facile', 'moyen', 'difficile'];
const VIDE = { titre: '', description: '', id_filiere: '', niveau: '', semaines: '', difficulte: 'moyen' };

/**
 * Panneau de dépôt d'une idée de projet (STA-03). Le focus entre dans le panneau, Échap le ferme
 * et le rend au bouton qui l'a ouvert (RI-16). Une seule action pleine, « Proposer mon idée ».
 */
export default function FormulaireIdee({ onFermer, onPublie }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [valeurs, setValeurs] = useState(VIDE);
  const [filieres, setFilieres] = useState([]);
  const [erreurs, setErreurs] = useState({});
  const [erreurServeur, setErreurServeur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    let vivant = true;
    filiereAPI
      .getTous()
      .then((liste) => vivant && setFilieres(liste ?? []))
      .catch(() => vivant && setFilieres([]));
    return () => {
      vivant = false;
    };
  }, []);

  const changer = (champ) => (evenement) => setValeurs((v) => ({ ...v, [champ]: evenement.target.value }));

  const verifier = () => {
    const trouvees = {};
    const titre = String(valeurs.titre).trim();
    const description = String(valeurs.description).trim();
    if (titre.length < 5) trouvees.titre = t('avisStage.idees.champs.titre');
    if (description.length < 30) trouvees.description = t('avisStage.idees.champs.description');
    if (valeurs.semaines !== '') {
      const semaines = Number(valeurs.semaines);
      if (!Number.isInteger(semaines) || semaines < 2 || semaines > 52) trouvees.semaines = t('avisStage.idees.champs.semaines');
    }
    setErreurs(trouvees);
    return Object.keys(trouvees).length === 0;
  };

  const envoyer = async (evenement) => {
    evenement.preventDefault();
    setErreurServeur('');
    if (!verifier()) return;
    setEnvoi(true);
    try {
      const { idee } = await ideeProjetAPI.proposer({
        titre: valeurs.titre.trim(),
        description: valeurs.description.trim(),
        id_filiere: valeurs.id_filiere === '' ? null : Number(valeurs.id_filiere),
        niveau: valeurs.niveau.trim() === '' ? null : valeurs.niveau.trim(),
        semaines: valeurs.semaines === '' ? null : Number(valeurs.semaines),
        difficulte: valeurs.difficulte,
      });
      toast.success(t('avisStage.idees.depot.publiee'));
      onPublie(idee);
    } catch (erreur) {
      const code = erreur?.response?.data?.code;
      setErreurServeur(t(`avisStage.idees.erreurs.${code}`, { defaultValue: t('avisStage.idees.erreurs.defaut') }));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Dialog open onClose={envoi ? undefined : onFermer} maxWidth="sm" fullWidth scroll="paper">
      <Box component="form" onSubmit={envoyer} noValidate>
        <DialogTitle component="h2">{t('avisStage.idees.depot.titre')}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('avisStage.idees.depot.intro')}
          </Typography>
          {erreurServeur && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {erreurServeur}
            </Alert>
          )}

          <Stack spacing={2}>
            <TextField
              label={t('avisStage.idees.depot.titreChamp')}
              value={valeurs.titre}
              onChange={changer('titre')}
              error={Boolean(erreurs.titre)}
              helperText={erreurs.titre}
              required
              autoFocus
              inputProps={{ maxLength: 150, dir: 'auto' }}
              fullWidth
            />
            <TextField
              label={t('avisStage.idees.depot.description')}
              value={valeurs.description}
              onChange={changer('description')}
              error={Boolean(erreurs.description)}
              helperText={erreurs.description || t('avisStage.idees.depot.descriptionAide')}
              required
              multiline
              minRows={4}
              inputProps={{ maxLength: 2000, dir: 'auto' }}
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <FormControl fullWidth>
                <InputLabel id="idee-filiere">{t('avisStage.idees.depot.filiere')}</InputLabel>
                <Select labelId="idee-filiere" label={t('avisStage.idees.depot.filiere')} value={valeurs.id_filiere} onChange={changer('id_filiere')}>
                  <MenuItem value="">{t('avisStage.idees.depot.filiere')}</MenuItem>
                  {filieres.map((filiere) => (
                    <MenuItem key={filiere.id_filiere} value={filiere.id_filiere}>
                      {[filiere.code_filiere, filiere.nom_filiere].filter(Boolean).join(' · ')}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label={t('avisStage.idees.depot.niveau')}
                value={valeurs.niveau}
                onChange={changer('niveau')}
                inputProps={{ maxLength: 50 }}
                fullWidth
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label={t('avisStage.idees.depot.duree')}
                type="number"
                value={valeurs.semaines}
                onChange={changer('semaines')}
                error={Boolean(erreurs.semaines)}
                helperText={erreurs.semaines}
                inputProps={{ min: 2, max: 52 }}
                fullWidth
              />
              <FormControl fullWidth>
                <InputLabel id="idee-difficulte">{t('avisStage.idees.depot.difficulte')}</InputLabel>
                <Select labelId="idee-difficulte" label={t('avisStage.idees.depot.difficulte')} value={valeurs.difficulte} onChange={changer('difficulte')}>
                  {DIFFICULTES.map((difficulte) => (
                    <MenuItem key={difficulte} value={difficulte}>
                      {t(`avisStage.idees.difficulte.${difficulte}`)}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText />
              </FormControl>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onFermer} disabled={envoi} sx={{ minHeight: 44 }}>
            {t('avisStage.idees.depot.annuler')}
          </Button>
          <Button type="submit" variant="contained" disabled={envoi} startIcon={envoi ? <CircularProgress size={16} /> : null} sx={{ minHeight: 44 }}>
            {t('avisStage.idees.depot.proposer')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
