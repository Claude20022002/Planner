import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import PageHeader from '../../design-system/components/PageHeader';
import { useToast } from '../../contexts/ToastContext';
import { annuaireAPI, filiereAPI } from '../../services/api';
import { ANCIEN_ELEVE, SITUATIONS } from '../../../../shared/anciens.js';

const LIBELLES_SITUATION = {
  poursuite_etudes: 'annuaire.annuaire.situation.poursuite_etudes',
  en_poste: 'annuaire.annuaire.situation.en_poste',
  en_recherche: 'annuaire.annuaire.situation.en_recherche',
  autre: 'annuaire.annuaire.situation.autre',
};

const MESSAGES_ERREUR = {
  CONSENTEMENT_REQUIS: 'annuaire.maFiche.erreurs.CONSENTEMENT_REQUIS',
  FICHE_INVALIDE: 'annuaire.maFiche.erreurs.FICHE_INVALIDE',
  FILIERE_INCONNUE: 'annuaire.maFiche.erreurs.FILIERE_INCONNUE',
};

const lienAutorise = (lien) => /^https?:\/\/\S+$/i.test(String(lien ?? ''));

const vider = () => ({
  promotion: String(new Date().getFullYear()),
  id_filiere: '',
  niveau_atteint: '',
  situation: 'en_poste',
  entreprise: '',
  ville: '',
  secteur: '',
  presentation: '',
  lien_externe: '',
  nom_complet: false,
  consent: false,
});

const depuisFiche = (fiche, nomComplet) => ({
  promotion: String(fiche.promotion ?? ''),
  id_filiere: fiche.id_filiere ? String(fiche.id_filiere) : '',
  niveau_atteint: fiche.niveau_atteint ?? '',
  situation: SITUATIONS.includes(fiche.situation) ? fiche.situation : 'en_poste',
  entreprise: fiche.entreprise ?? '',
  ville: fiche.ville ?? '',
  secteur: fiche.secteur ?? '',
  presentation: fiche.presentation ?? '',
  lien_externe: fiche.lien_externe ?? '',
  nom_complet: Boolean(nomComplet),
  // Le consentement ne se déduit jamais d'une déclaration antérieure : il se redonne à chaque envoi
  consent: false,
});

/** Vrai une seconde après le montage : l'indicateur d'attente n'apparaît que s'il sert (RI-11). */
function useApresUneSeconde() {
  const [passe, setPasse] = useState(false);
  useEffect(() => {
    const minuteur = setTimeout(() => setPasse(true), 1000);
    return () => clearTimeout(minuteur);
  }, []);
  return passe;
}

/**
 * Sa fiche d'ancien (STA-04) : créer, modifier, retirer. Le consentement est exigé à chaque envoi
 * et daté par le serveur ; le retrait sort la fiche de l'annuaire immédiatement, et revenir demande
 * une nouvelle déclaration. Aucun champ de coordonnée n'existe : il n'y a rien à saisir de tel.
 */
export default function MaFiche() {
  const { t } = useTranslation();
  const toast = useToast();
  const [valeurs, setValeurs] = useState(vider);
  const [fiche, setFiche] = useState(null);
  const [retire, setRetire] = useState(false);
  const [filieres, setFilieres] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  const [erreurs, setErreurs] = useState({});
  const [erreurServeur, setErreurServeur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [retrait, setRetrait] = useState(false);
  const attenteVisible = useApresUneSeconde();
  const anneeCourante = new Date().getFullYear();

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(false);
    try {
      const reponse = await annuaireAPI.maFiche();
      setFiche(reponse.fiche ?? null);
      setRetire(Boolean(reponse.retire));
      setValeurs(reponse.fiche ? depuisFiche(reponse.fiche, reponse.nom_complet) : vider());
    } catch {
      setErreur(true);
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  // Les filières ne servent qu'au choix : leur absence ne bloque pas la fiche
  useEffect(() => {
    let vivant = true;
    filiereAPI
      .getTous()
      .then((liste) => vivant && setFilieres(liste))
      .catch(() => {});
    return () => {
      vivant = false;
    };
  }, []);

  const changer = (champ) => (evenement) =>
    setValeurs((v) => ({ ...v, [champ]: evenement.target.type === 'checkbox' ? evenement.target.checked : evenement.target.value }));

  const verifier = () => {
    const trouvees = {};
    const annee = Number(valeurs.promotion);
    if (!Number.isInteger(annee) || annee < ANCIEN_ELEVE.promotionMin || annee > anneeCourante) {
      trouvees.promotion = t('annuaire.maFiche.champsErreur.promotion');
    }
    if (!SITUATIONS.includes(valeurs.situation)) trouvees.situation = t('annuaire.maFiche.erreurs.FICHE_INVALIDE');
    const presentation = valeurs.presentation.trim();
    if (presentation && presentation.length < ANCIEN_ELEVE.presentationMin) {
      trouvees.presentation = t('annuaire.maFiche.champsErreur.presentation');
    }
    const lien = valeurs.lien_externe.trim();
    if (lien && !lienAutorise(lien)) trouvees.lien_externe = t('annuaire.maFiche.champsErreur.lien');
    if (!valeurs.consent) trouvees.consent = t('annuaire.maFiche.erreurs.CONSENTEMENT_REQUIS');
    setErreurs(trouvees);
    return Object.keys(trouvees).length === 0;
  };

  const envoyer = async (evenement) => {
    evenement.preventDefault();
    setErreurServeur('');
    if (!verifier()) return;
    setEnvoi(true);
    try {
      const { fiche: enregistree, reactivation } = await annuaireAPI.enregistrer({
        promotion: Number(valeurs.promotion),
        id_filiere: valeurs.id_filiere === '' ? null : Number(valeurs.id_filiere),
        niveau_atteint: valeurs.niveau_atteint,
        situation: valeurs.situation,
        entreprise: valeurs.entreprise,
        ville: valeurs.ville,
        secteur: valeurs.secteur,
        presentation: valeurs.presentation,
        lien_externe: valeurs.lien_externe,
        nom_complet: valeurs.nom_complet,
        consent: valeurs.consent,
      });
      setFiche(enregistree);
      setRetire(false);
      setValeurs((v) => ({ ...depuisFiche(enregistree, v.nom_complet), consent: false }));
      setErreurs({});
      toast.success(t(reactivation ? 'annuaire.maFiche.reactivation' : 'annuaire.maFiche.enregistree'));
    } catch (erreurApi) {
      const code = erreurApi?.response?.data?.code;
      setErreurServeur(t(MESSAGES_ERREUR[code] ?? 'annuaire.maFiche.erreurs.defaut'));
    } finally {
      setEnvoi(false);
    }
  };

  const retirer = async () => {
    setRetrait(true);
    try {
      await annuaireAPI.retirer();
      setRetire(true);
      setValeurs((v) => ({ ...v, consent: false }));
      toast.success(t('annuaire.maFiche.retireeToast'));
    } catch {
      toast.error(t('annuaire.maFiche.erreurs.retrait'));
    } finally {
      setRetrait(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader title={t('annuaire.maFiche.titre')} subtitle={t('annuaire.maFiche.sousTitre')} />

      {erreur && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={charger} sx={{ minHeight: 44 }}>
              {t('annuaire.maFiche.reessayer')}
            </Button>
          }
        >
          {t('annuaire.maFiche.erreur')}
        </Alert>
      )}

      {!erreur && chargement && (
        <>
          {attenteVisible ? (
            <Stack direction="row" spacing={1.5} alignItems="center" role="status">
              <CircularProgress size={20} />
              <Typography variant="body2" color="text.secondary">
                {t('annuaire.maFiche.chargement')}
              </Typography>
            </Stack>
          ) : (
            <Stack spacing={1.5} aria-hidden="true">
              {[0, 1, 2].map((cle) => (
                <Skeleton key={cle} variant="rounded" height={72} />
              ))}
            </Stack>
          )}
        </>
      )}

      {!erreur && !chargement && (
        <Box component="form" onSubmit={envoyer} noValidate sx={{ maxWidth: 720 }}>
          {retire && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {t('annuaire.maFiche.retiree')}
            </Alert>
          )}
          {erreurServeur && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {erreurServeur}
            </Alert>
          )}

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {fiche ? t('annuaire.maFiche.intro') : t('annuaire.maFiche.absente')}
          </Typography>

          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label={t('annuaire.maFiche.champs.promotion')}
                type="number"
                value={valeurs.promotion}
                onChange={changer('promotion')}
                error={Boolean(erreurs.promotion)}
                helperText={erreurs.promotion || t('annuaire.maFiche.champs.promotionAide')}
                inputProps={{ min: ANCIEN_ELEVE.promotionMin, max: anneeCourante }}
                required
                fullWidth
              />
              <TextField
                select
                label={t('annuaire.maFiche.champs.filiere')}
                value={valeurs.id_filiere}
                onChange={changer('id_filiere')}
                fullWidth
              >
                <MenuItem value="">{t('annuaire.maFiche.champs.aucuneFiliere')}</MenuItem>
                {filieres.map((filiere) => (
                  <MenuItem key={filiere.id_filiere} value={String(filiere.id_filiere)}>
                    {filiere.nom_filiere}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <FormControl fullWidth required error={Boolean(erreurs.situation)}>
                <InputLabel id="ancien-situation">{t('annuaire.maFiche.champs.situation')}</InputLabel>
                <Select
                  labelId="ancien-situation"
                  label={t('annuaire.maFiche.champs.situation')}
                  value={valeurs.situation}
                  onChange={changer('situation')}
                >
                  {SITUATIONS.map((situation) => (
                    <MenuItem key={situation} value={situation}>
                      {t(LIBELLES_SITUATION[situation])}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{erreurs.situation}</FormHelperText>
              </FormControl>
              <TextField
                label={t('annuaire.maFiche.champs.niveau')}
                value={valeurs.niveau_atteint}
                onChange={changer('niveau_atteint')}
                helperText={t('annuaire.maFiche.champs.niveauAide')}
                inputProps={{ maxLength: ANCIEN_ELEVE.niveauMax, dir: 'auto' }}
                fullWidth
              />
            </Stack>

            <TextField
              label={t('annuaire.maFiche.champs.entreprise')}
              value={valeurs.entreprise}
              onChange={changer('entreprise')}
              inputProps={{ maxLength: ANCIEN_ELEVE.entrepriseMax, dir: 'auto' }}
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label={t('annuaire.maFiche.champs.ville')}
                value={valeurs.ville}
                onChange={changer('ville')}
                inputProps={{ maxLength: ANCIEN_ELEVE.villeMax, dir: 'auto' }}
                fullWidth
              />
              <TextField
                label={t('annuaire.maFiche.champs.secteur')}
                value={valeurs.secteur}
                onChange={changer('secteur')}
                inputProps={{ maxLength: ANCIEN_ELEVE.secteurMax, dir: 'auto' }}
                fullWidth
              />
            </Stack>

            <TextField
              label={t('annuaire.maFiche.champs.presentation')}
              value={valeurs.presentation}
              onChange={changer('presentation')}
              error={Boolean(erreurs.presentation)}
              helperText={erreurs.presentation || t('annuaire.maFiche.champs.presentationAide')}
              multiline
              minRows={4}
              inputProps={{ maxLength: ANCIEN_ELEVE.presentationMax, dir: 'auto' }}
              fullWidth
            />

            <TextField
              label={t('annuaire.maFiche.champs.lien')}
              value={valeurs.lien_externe}
              onChange={changer('lien_externe')}
              error={Boolean(erreurs.lien_externe)}
              helperText={erreurs.lien_externe || t('annuaire.maFiche.champs.lienAide')}
              inputProps={{ maxLength: ANCIEN_ELEVE.lienMax, dir: 'ltr' }}
              fullWidth
            />

            <Box>
              <FormControlLabel
                control={<Checkbox checked={valeurs.nom_complet} onChange={changer('nom_complet')} />}
                label={t('annuaire.maFiche.champs.nomComplet')}
              />
              <br />
              <FormControlLabel
                control={<Checkbox checked={valeurs.consent} onChange={changer('consent')} />}
                label={t('annuaire.maFiche.champs.consentement')}
              />
              {erreurs.consent && (
                <FormHelperText error sx={{ marginInlineStart: 4 }}>
                  {erreurs.consent}
                </FormHelperText>
              )}
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button type="submit" variant="contained" disabled={envoi} startIcon={envoi ? <CircularProgress size={16} /> : null} sx={{ minHeight: 44 }}>
                {t('annuaire.maFiche.enregistrer')}
              </Button>
              {fiche && !retire && (
                <Button onClick={retirer} disabled={retrait || envoi} color="error" variant="outlined" sx={{ minHeight: 44 }}>
                  {t('annuaire.maFiche.retirer')}
                </Button>
              )}
            </Stack>
            <Typography variant="body2" color="text.secondary">
              {t('annuaire.maFiche.retirerAide')}
            </Typography>
          </Stack>
        </Box>
      )}
    </DashboardLayout>
  );
}
