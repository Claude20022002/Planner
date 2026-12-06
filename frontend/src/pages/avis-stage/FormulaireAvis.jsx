import { useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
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
import { avisStageAPI } from '../../services/api';

const TYPES_PHOTO = ['image/png', 'image/jpeg', 'image/webp'];
const TAILLE_MAX_PHOTO = 2 * 1024 * 1024;
const NOTES = [5, 4, 3, 2, 1];

const VIDE = {
  company_name: '',
  company_city: '',
  position: '',
  description: '',
  rating: 5,
  is_paid: false,
  year_done: String(new Date().getFullYear()),
  auteur_nomme: false,
  consent: false,
};

/**
 * Panneau de dépôt d'un avis (STA-03). Le panneau prend le focus à l'ouverture et Échap le ferme
 * (comportement du dialogue MUI, RI-16) : le focus revient au bouton qui l'a ouvert. Une seule
 * action pleine, « Publier mon avis » (RI-01). Les erreurs restent près du champ, la saisie est gardée.
 */
export default function FormulaireAvis({ onFermer, onPublie }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [valeurs, setValeurs] = useState(VIDE);
  const [fichier, setFichier] = useState(null);
  const [erreurs, setErreurs] = useState({});
  const [erreurServeur, setErreurServeur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const champPhoto = useRef(null);
  const anneeCourante = new Date().getFullYear();

  const changer = (champ) => (evenement) =>
    setValeurs((v) => ({ ...v, [champ]: evenement.target.type === 'checkbox' ? evenement.target.checked : evenement.target.value }));

  const verifier = () => {
    const trouvees = {};
    if (String(valeurs.company_name).trim().length < 2) trouvees.company_name = t('avisStage.avis.champs.entreprise');
    if (String(valeurs.description).trim().length < 20) trouvees.description = t('avisStage.avis.champs.description');
    if (!(valeurs.rating >= 1 && valeurs.rating <= 5)) trouvees.rating = t('avisStage.avis.champs.note');
    const annee = Number(valeurs.year_done);
    if (valeurs.year_done !== '' && !(annee >= 2000 && annee <= anneeCourante)) trouvees.year_done = t('avisStage.avis.champs.annee');
    if (!valeurs.consent) trouvees.consent = t('avisStage.avis.erreurs.CONSENTEMENT_REQUIS');
    setErreurs(trouvees);
    return Object.keys(trouvees).length === 0;
  };

  const choisirPhoto = (evenement) => {
    const choisi = evenement.target.files?.[0] ?? null;
    if (!choisi) return setFichier(null);
    if (!TYPES_PHOTO.includes(choisi.type)) {
      setErreurs((e) => ({ ...e, photo: t('avisStage.avis.depot.photoAide') }));
      return setFichier(null);
    }
    if (choisi.size > TAILLE_MAX_PHOTO) {
      setErreurs((e) => ({ ...e, photo: t('avisStage.avis.depot.photoAide') }));
      return setFichier(null);
    }
    setErreurs((e) => ({ ...e, photo: undefined }));
    setFichier(choisi);
  };

  const envoyer = async (evenement) => {
    evenement.preventDefault();
    setErreurServeur('');
    if (!verifier()) return;
    setEnvoi(true);
    try {
      const { modifie, avis } = await avisStageAPI.publier({
        ...valeurs,
        rating: Number(valeurs.rating),
        year_done: valeurs.year_done === '' ? null : Number(valeurs.year_done),
      });
      let photoEnEchec = false;
      if (fichier) {
        try {
          await avisStageAPI.deposerPhoto(avis.id, fichier);
        } catch {
          photoEnEchec = true;
        }
      }
      toast.success(t(modifie ? 'avisStage.avis.depot.modifie' : 'avisStage.avis.depot.publie'));
      if (photoEnEchec) toast.warning(t('avisStage.avis.depot.photoEchec'));
      onPublie(avis);
    } catch (erreur) {
      const code = erreur?.response?.data?.code;
      setErreurServeur(t(`avisStage.avis.erreurs.${code}`, { defaultValue: t('avisStage.avis.erreurs.defaut') }));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Dialog open onClose={envoi ? undefined : onFermer} maxWidth="sm" fullWidth scroll="paper">
      <Box component="form" onSubmit={envoyer} noValidate>
        <DialogTitle component="h2">{t('avisStage.avis.depot.titre')}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('avisStage.avis.depot.intro')}
          </Typography>
          {erreurServeur && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {erreurServeur}
            </Alert>
          )}

          <Stack spacing={2}>
            <TextField
              label={t('avisStage.avis.depot.entreprise')}
              value={valeurs.company_name}
              onChange={changer('company_name')}
              error={Boolean(erreurs.company_name)}
              helperText={erreurs.company_name}
              required
              autoFocus
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField label={t('avisStage.avis.depot.ville')} value={valeurs.company_city} onChange={changer('company_city')} fullWidth />
              <TextField label={t('avisStage.avis.depot.poste')} value={valeurs.position} onChange={changer('position')} fullWidth />
            </Stack>
            <TextField
              label={t('avisStage.avis.depot.description')}
              value={valeurs.description}
              onChange={changer('description')}
              error={Boolean(erreurs.description)}
              helperText={erreurs.description || t('avisStage.avis.depot.descriptionAide')}
              required
              multiline
              minRows={4}
              inputProps={{ maxLength: 3000, dir: 'auto' }}
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <FormControl fullWidth error={Boolean(erreurs.rating)}>
                <InputLabel id="avis-note">{t('avisStage.avis.depot.note')}</InputLabel>
                <Select labelId="avis-note" label={t('avisStage.avis.depot.note')} value={valeurs.rating} onChange={changer('rating')}>
                  {NOTES.map((note) => (
                    <MenuItem key={note} value={note}>
                      {t('avisStage.avis.noteSur', { note })}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{erreurs.rating}</FormHelperText>
              </FormControl>
              <TextField
                label={t('avisStage.avis.depot.annee')}
                type="number"
                value={valeurs.year_done}
                onChange={changer('year_done')}
                error={Boolean(erreurs.year_done)}
                helperText={erreurs.year_done}
                inputProps={{ min: 2000, max: anneeCourante }}
                fullWidth
              />
            </Stack>

            <FormControlLabel control={<Checkbox checked={valeurs.is_paid} onChange={changer('is_paid')} />} label={t('avisStage.avis.depot.remunere')} />
            <FormControlLabel
              control={<Checkbox checked={valeurs.auteur_nomme} onChange={changer('auteur_nomme')} />}
              label={t('avisStage.avis.depot.nomme')}
            />

            <Box>
              <Button component="label" variant="outlined" size="small" sx={{ minHeight: 44 }}>
                {t('avisStage.avis.depot.photo')}
                <input ref={champPhoto} type="file" accept={TYPES_PHOTO.join(',')} hidden onChange={choisirPhoto} />
              </Button>
              <FormHelperText error={Boolean(erreurs.photo)}>{erreurs.photo || t('avisStage.avis.depot.photoAide')}</FormHelperText>
              {fichier && (
                <Typography variant="body2" color="text.secondary">
                  {fichier.name}
                </Typography>
              )}
            </Box>

            <Box>
              <FormControlLabel
                control={<Checkbox checked={valeurs.consent} onChange={changer('consent')} />}
                label={t('avisStage.avis.depot.consentement')}
              />
              {erreurs.consent && (
                <FormHelperText error sx={{ marginInlineStart: 4 }}>
                  {erreurs.consent}
                </FormHelperText>
              )}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onFermer} disabled={envoi} sx={{ minHeight: 44 }}>
            {t('avisStage.avis.depot.annuler')}
          </Button>
          <Button type="submit" variant="contained" disabled={envoi} startIcon={envoi ? <CircularProgress size={16} /> : null} sx={{ minHeight: 44 }}>
            {t('avisStage.avis.depot.publier')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
