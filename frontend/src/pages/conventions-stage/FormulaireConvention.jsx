import { useState } from 'react';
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
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../contexts/ToastContext';
import { conventionStageAPI } from '../../services/api';
import { CONVENTION_STAGE, verifierConvention } from '../../../../shared/conventionsStage.js';

const VIDE = {
  entreprise: '',
  ville: '',
  poste: '',
  missions: '',
  date_debut: '',
  date_fin: '',
  id_offre_stage: '',
  tuteur: { nom: '', fonction: '', email: '', telephone: '' },
};

/** Les valeurs du formulaire : celles de la convention à corriger, ou un formulaire vide. */
const depuis = (convention) =>
  convention
    ? {
        entreprise: convention.entreprise ?? '',
        ville: convention.ville ?? '',
        poste: convention.poste ?? '',
        missions: convention.missions ?? '',
        date_debut: convention.date_debut ?? '',
        date_fin: convention.date_fin ?? '',
        id_offre_stage: convention.id_offre_stage ? String(convention.id_offre_stage) : '',
        tuteur: {
          nom: convention.tuteur?.nom ?? '',
          fonction: convention.tuteur?.fonction ?? '',
          email: convention.tuteur?.email ?? '',
          telephone: convention.tuteur?.telephone ?? '',
        },
      }
    : VIDE;

/**
 * Panneau d'une convention (STA-02) : le contrat et son tuteur, en deux sections. Le site contrôle
 * avec `verifierConvention`, la même règle que le serveur, et garde la saisie quand le refus vient
 * du serveur (RI-16). La filière et le brouillon sont posés par le serveur, jamais ici.
 */
export default function FormulaireConvention({ convention = null, offres = [], onFermer, onEnregistre }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [valeurs, setValeurs] = useState(() => depuis(convention));
  const [erreurs, setErreurs] = useState({});
  const [erreurServeur, setErreurServeur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const changer = (champ) => (evenement) => setValeurs((v) => ({ ...v, [champ]: evenement.target.value }));
  const changerTuteur = (champ) => (evenement) =>
    setValeurs((v) => ({ ...v, tuteur: { ...v.tuteur, [champ]: evenement.target.value } }));

  const envoyer = async (evenement) => {
    evenement.preventDefault();
    setErreurServeur('');
    const { motif } = verifierConvention(valeurs);
    if (motif) {
      setErreurs({ [motif]: t(`conventions.champs.${motif}`) });
      return;
    }
    setErreurs({});
    setEnvoi(true);
    try {
      const corps = { ...valeurs, id_offre_stage: valeurs.id_offre_stage === '' ? null : Number(valeurs.id_offre_stage) };
      const enregistree = convention
        ? await conventionStageAPI.modifier(convention.id, corps)
        : await conventionStageAPI.creer(corps);
      toast.success(t(convention ? 'conventions.formulaire.modifiee' : 'conventions.formulaire.creee'));
      onEnregistre(enregistree);
    } catch (erreur) {
      const code = erreur?.response?.data?.code;
      setErreurServeur(t(`conventions.erreurs.${code}`, { defaultValue: t('conventions.erreurs.defaut') }));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Dialog open onClose={envoi ? undefined : onFermer} maxWidth="sm" fullWidth scroll="paper">
      <Box component="form" onSubmit={envoyer} noValidate>
        <DialogTitle component="h2">
          {t(convention ? 'conventions.formulaire.titreModification' : 'conventions.formulaire.titreNouvelle')}
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('conventions.formulaire.intro')}
          </Typography>
          {erreurServeur && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {erreurServeur}
            </Alert>
          )}

          <Stack spacing={2}>
            <TextField
              label={t('conventions.formulaire.entreprise')}
              value={valeurs.entreprise}
              onChange={changer('entreprise')}
              error={Boolean(erreurs.entreprise)}
              helperText={erreurs.entreprise}
              inputProps={{ maxLength: CONVENTION_STAGE.entrepriseMax, dir: 'auto' }}
              required
              autoFocus
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label={t('conventions.formulaire.poste')}
                value={valeurs.poste}
                onChange={changer('poste')}
                error={Boolean(erreurs.poste)}
                helperText={erreurs.poste}
                inputProps={{ maxLength: CONVENTION_STAGE.posteMax, dir: 'auto' }}
                required
                fullWidth
              />
              <TextField
                label={t('conventions.formulaire.ville')}
                value={valeurs.ville}
                onChange={changer('ville')}
                error={Boolean(erreurs.ville)}
                helperText={erreurs.ville}
                inputProps={{ maxLength: CONVENTION_STAGE.villeMax, dir: 'auto' }}
                required
                fullWidth
              />
            </Stack>
            <TextField
              label={t('conventions.formulaire.missions')}
              value={valeurs.missions}
              onChange={changer('missions')}
              error={Boolean(erreurs.missions)}
              helperText={erreurs.missions || t('conventions.formulaire.missionsAide')}
              required
              multiline
              minRows={4}
              inputProps={{ maxLength: CONVENTION_STAGE.missionsMax, dir: 'auto' }}
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label={t('conventions.formulaire.dateDebut')}
                type="date"
                value={valeurs.date_debut}
                onChange={changer('date_debut')}
                error={Boolean(erreurs.dates)}
                InputLabelProps={{ shrink: true }}
                required
                fullWidth
              />
              <TextField
                label={t('conventions.formulaire.dateFin')}
                type="date"
                value={valeurs.date_fin}
                onChange={changer('date_fin')}
                error={Boolean(erreurs.dates)}
                helperText={erreurs.dates}
                InputLabelProps={{ shrink: true }}
                required
                fullWidth
              />
            </Stack>

            {offres.length > 0 && (
              <FormControl fullWidth>
                <InputLabel id="convention-offre">{t('conventions.formulaire.offre')}</InputLabel>
                <Select
                  labelId="convention-offre"
                  label={t('conventions.formulaire.offre')}
                  value={valeurs.id_offre_stage}
                  onChange={changer('id_offre_stage')}
                >
                  <MenuItem value="">{t('conventions.formulaire.aucuneOffre')}</MenuItem>
                  {offres.map((offre) => (
                    <MenuItem key={offre.id} value={String(offre.id)}>
                      {[offre.titre, offre.entreprise].filter(Boolean).join(' · ')}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <Box>
              <Typography variant="subtitle2" component="h3">
                {t('conventions.formulaire.tuteurSection')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                {t('conventions.formulaire.tuteurAide')}
              </Typography>
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    label={t('conventions.formulaire.tuteurNom')}
                    value={valeurs.tuteur.nom}
                    onChange={changerTuteur('nom')}
                    error={Boolean(erreurs.tuteur)}
                    helperText={erreurs.tuteur}
                    inputProps={{ maxLength: CONVENTION_STAGE.tuteurNomMax, dir: 'auto' }}
                    required
                    fullWidth
                  />
                  <TextField
                    label={t('conventions.formulaire.tuteurFonction')}
                    value={valeurs.tuteur.fonction}
                    onChange={changerTuteur('fonction')}
                    inputProps={{ maxLength: CONVENTION_STAGE.tuteurFonctionMax, dir: 'auto' }}
                    fullWidth
                  />
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    label={t('conventions.formulaire.tuteurEmail')}
                    type="email"
                    value={valeurs.tuteur.email}
                    onChange={changerTuteur('email')}
                    error={Boolean(erreurs.tuteur_email)}
                    helperText={erreurs.tuteur_email}
                    inputProps={{ maxLength: CONVENTION_STAGE.emailMax }}
                    fullWidth
                  />
                  <TextField
                    label={t('conventions.formulaire.tuteurTelephone')}
                    type="tel"
                    value={valeurs.tuteur.telephone}
                    onChange={changerTuteur('telephone')}
                    error={Boolean(erreurs.tuteur_telephone)}
                    helperText={erreurs.tuteur_telephone}
                    inputProps={{ maxLength: CONVENTION_STAGE.telephoneMax }}
                    fullWidth
                  />
                </Stack>
              </Stack>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onFermer} disabled={envoi} sx={{ minHeight: 44 }}>
            {t('conventions.actions.annuler')}
          </Button>
          <Button type="submit" variant="contained" disabled={envoi} startIcon={envoi ? <CircularProgress size={16} /> : null} sx={{ minHeight: 44 }}>
            {t('conventions.formulaire.enregistrer')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
