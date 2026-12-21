import { useEffect, useRef, useState } from 'react';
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
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../contexts/ToastContext';
import { filiereAPI, ideeProjetAPI } from '../../services/api';

/** Vrai `delai` millisecondes après le début de `actif`, faux dès qu'il s'arrête (RI-11). */
function useApres(actif, delai) {
  const [passe, setPasse] = useState(false);
  useEffect(() => {
    if (!actif) {
      setPasse(false);
      return undefined;
    }
    const minuteur = setTimeout(() => setPasse(true), delai);
    return () => clearTimeout(minuteur);
  }, [actif, delai]);
  return passe;
}

/**
 * Demande de trois idées à l'IA (STA-03, plan § 6.4). Ce qui part est écrit sous les champs :
 * la filière, le niveau et les centres d'intérêt, et rien d'autre — ni nom, ni adresse, ni compte.
 * L'attente montre un indicateur après une seconde, et « Arrêter » avec la progression après dix.
 */
export default function FormulaireIa({ onFermer, onRecues }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [valeurs, setValeurs] = useState({ id_filiere: '', niveau: '', centres_interet: '' });
  const [filieres, setFilieres] = useState([]);
  const [credits, setCredits] = useState(null);
  const [indisponible, setIndisponible] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');
  const controleur = useRef(null);
  const attenteVisible = useApres(enCours, 1000);
  const arretVisible = useApres(enCours, 10000);

  useEffect(() => {
    let vivant = true;
    ideeProjetAPI
      .credits()
      .then((reponse) => vivant && setCredits(reponse))
      .catch((probleme) => vivant && setIndisponible(probleme?.status === 503));
    filiereAPI
      .getTous()
      .then((liste) => vivant && setFilieres(liste ?? []))
      .catch(() => vivant && setFilieres([]));
    return () => {
      vivant = false;
    };
  }, []);

  // Sortie du panneau pendant une demande : l'appel est arrêté, rien n'est laissé en suspens
  useEffect(() => () => controleur.current?.abort(), []);

  const changer = (champ) => (evenement) => setValeurs((v) => ({ ...v, [champ]: evenement.target.value }));
  const epuise = credits ? credits.restantes <= 0 : false;

  const lancer = async (evenement) => {
    evenement.preventDefault();
    if (enCours || indisponible) return;
    setErreur('');
    setEnCours(true);
    controleur.current = new AbortController();
    try {
      const { idees, restantes } = await ideeProjetAPI.demanderIa(
        {
          id_filiere: valeurs.id_filiere === '' ? null : Number(valeurs.id_filiere),
          niveau: valeurs.niveau.trim() === '' ? null : valeurs.niveau.trim(),
          centres_interet: valeurs.centres_interet.trim() === '' ? null : valeurs.centres_interet.trim(),
        },
        controleur.current.signal,
      );
      setCredits((c) => ({ ...(c ?? {}), restantes }));
      toast.success(t('avisStage.idees.ia.recues', { count: idees.length }));
      onRecues(idees, restantes);
    } catch (probleme) {
      const code = probleme?.response?.data?.code;
      if (probleme?.name === 'AbortError') {
        toast.info(t('avisStage.idees.ia.arrete'));
      } else if (code === 'QUOTA_IDEES') {
        setErreur(t('avisStage.idees.ia.quota'));
        setCredits((c) => ({ ...(c ?? {}), restantes: 0 }));
      } else if (code === 'IA_SANS_IDEE') {
        setErreur(t('avisStage.idees.ia.sansIdee'));
      } else if (probleme?.status === 503) {
        setErreur(t('avisStage.idees.ia.nonConfiguree'));
        setIndisponible(true);
      } else {
        setErreur(t('avisStage.idees.ia.echec'));
      }
    } finally {
      controleur.current = null;
      setEnCours(false);
    }
  };

  const arreter = () => {
    controleur.current?.abort();
  };

  return (
    <Dialog open onClose={enCours ? undefined : onFermer} maxWidth="sm" fullWidth scroll="paper">
      <Box component="form" onSubmit={lancer} noValidate>
        <DialogTitle component="h2">{t('avisStage.idees.ia.titre')}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('avisStage.idees.ia.intro')}
          </Typography>

          {indisponible && (
            <Alert severity="info" sx={{ mb: 2 }}>
              {t('avisStage.idees.ia.indisponible')}
            </Alert>
          )}
          {erreur && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {erreur}
            </Alert>
          )}

          <Stack spacing={2}>
            <FormControl fullWidth>
              <InputLabel id="ia-filiere">{t('avisStage.idees.depot.filiere')}</InputLabel>
              <Select labelId="ia-filiere" label={t('avisStage.idees.depot.filiere')} value={valeurs.id_filiere} onChange={changer('id_filiere')}>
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
            <TextField
              label={t('avisStage.idees.ia.centres')}
              value={valeurs.centres_interet}
              onChange={changer('centres_interet')}
              helperText={t('avisStage.idees.ia.centresAide')}
              inputProps={{ maxLength: 500 }}
              fullWidth
            />
          </Stack>

          {enCours && attenteVisible && (
            <Box sx={{ mt: 2.5 }} role="status">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <CircularProgress size={18} />
                <Typography variant="body2" color="text.secondary">
                  {t('avisStage.idees.ia.attente')}
                </Typography>
              </Stack>
              {arretVisible && <LinearProgress sx={{ mt: 1.5 }} />}
            </Box>
          )}

          {epuise && !enCours && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {t('avisStage.idees.ia.epuise')}
            </Typography>
          )}
          {credits && credits.restantes > 0 && !enCours && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {t('avisStage.idees.ia.restantes', { count: credits.restantes })}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          {enCours && arretVisible ? (
            <Button onClick={arreter} sx={{ minHeight: 44 }}>
              {t('avisStage.idees.ia.arreter')}
            </Button>
          ) : (
            <Button onClick={onFermer} disabled={enCours} sx={{ minHeight: 44 }}>
              {t('avisStage.idees.fermer')}
            </Button>
          )}
          <Button
            type="submit"
            variant="contained"
            disabled={enCours || indisponible || epuise}
            startIcon={enCours ? <CircularProgress size={16} /> : null}
            sx={{ minHeight: 44 }}
          >
            {t('avisStage.idees.ia.lancer')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
