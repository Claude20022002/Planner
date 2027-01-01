/**
 * Dépôt d'un énoncé ou d'une copie (COU-02, lot b) : le poids est montré avant l'envoi,
 * la progression et « Arrêter » pendant l'envoi, « Annuler » avant un remplacement. `bloque` : clé du texte qui dit pourquoi la copie ne se remplace plus. `ferme` : le dépôt n'est plus possible, la raison est écrite par la page.
 * `copie` : le dépôt d'un étudiant, sans les anciens .doc et .ppt.
 * `nature` : le travail attendu (COU-19), déjà lu par `natureLue` ; les formats se lisent avant le choix, et un refus les rappelle.
 * `points` : ce que l'étudiant coche avant l'envoi (COU-17) ; les cases ne sont pas enregistrées et restent après un échec.
 */
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress, Typography } from '@mui/material';
import PointsAVerifier from './PointsAVerifier';
import { acceptes, avisFichier, cleErreurDepot, poidsLisible } from './phrases';
import { pointsRestants } from './points';

const cible = { minHeight: 44 };

export default function DepotFichier({ existant, bloque, ferme = false, envoyer, onFini, libelleDeposer, libelleRemplacer, points = [], copie = false, nature = null }) {
  const { t } = useTranslation();
  const unites = { ko: t('devoirsFichier.ko'), mo: t('devoirsFichier.mo') };
  const [fichier, setFichier] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [progres, setProgres] = useState(null);
  const [coupe, setCoupe] = useState(null);
  const [confirmer, setConfirmer] = useState(false);
  const [coches, setCoches] = useState([]);
  const idRestants = useId();
  const idFormats = useId();
  const restants = pointsRestants(points, coches);
  const formats = nature ? t(`natureDevoir.formats.${nature}`) : '';
  const phraseErreur = (cle) => (nature && ['refuse', 'ancienFormat'].includes(cle) ? t('natureDevoir.mauvaisFormat', { formats }) : t(`devoirsFichier.${cle}`));

  const choisir = (e) => {
    const choisi = e.target.files?.[0] ?? null;
    e.target.value = '';
    const avis = avisFichier(choisi, copie, nature);
    setFichier(choisi);
    setErreur(avis);
    setProgres(null);
  };

  const lancer = async () => {
    setConfirmer(false);
    if (!fichier || erreur || restants) return;
    const envoi = envoyer(fichier, setProgres);
    setCoupe(() => envoi.arreter);
    setProgres(0);
    try {
      await envoi.promesse;
      setFichier(null);
      setErreur(null);
      setCoches([]); // une autre copie se vérifie à son tour
      onFini?.();
    } catch (e) {
      if (!e?.arrete) setErreur(cleErreurDepot(e?.status, e?.code));
      // Fermé, ou copie traitée pendant l'envoi : la page relue montre pourquoi
      if (e?.status === 409) onFini?.();
    } finally {
      setProgres(null);
      setCoupe(null);
    }
  };

  const demanderEnvoi = () => {
    if (existant) setConfirmer(true);
    else lancer();
  };

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      {existant && (
        <Typography variant="body2">
          {existant.nom} ({poidsLisible(existant.taille, unites)})
        </Typography>
      )}
      {nature && !bloque && !ferme && <Typography id={idFormats}>{t('natureDevoir.aRendreEn', { formats })}</Typography>}
      {!bloque && !ferme && <PointsAVerifier points={points} coches={coches} fige={progres !== null} changer={setCoches} />}
      {bloque ? (
        <Typography role="status">{t(`devoirsFichier.${bloque}`)}</Typography>
      ) : ferme ? null : (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button component="label" aria-describedby={nature ? idFormats : undefined} variant={fichier ? 'outlined' : 'contained'} sx={cible}>
            {t('devoirsFichier.choisir')}
            <input hidden type="file" accept={acceptes(copie, nature)} onChange={choisir} />
          </Button>
          {fichier && !erreur && progres === null && (
            <Button variant="contained" sx={cible} disabled={restants > 0} aria-describedby={restants ? idRestants : undefined} onClick={demanderEnvoi}>
              {existant ? libelleRemplacer : libelleDeposer}
            </Button>
          )}
        </Box>
      )}
      {fichier && (
        <Typography variant="body2">{t('devoirsFichier.poidsChoisi', { poids: poidsLisible(fichier.size, unites) })}</Typography>
      )}
      {fichier && !erreur && progres === null && restants > 0 && (
        <Typography id={idRestants} role="status" variant="body2">{t('pointsAVerifier.restants', { count: restants })}</Typography>
      )}
      {erreur && <Typography role="alert" color="error">{phraseErreur(erreur)}</Typography>}
      {progres !== null && (
        <Box>
          <Typography role="status">{t('devoirsFichier.envoi', { progres })}</Typography>
          <LinearProgress variant="determinate" value={progres} aria-valuenow={progres} aria-valuemin={0} aria-valuemax={100} />
          <Button variant="outlined" sx={{ ...cible, marginBlockStart: 1 }} onClick={() => coupe?.()}>
            {t('devoirsFichier.arreter')}
          </Button>
        </Box>
      )}
      <Dialog open={confirmer} onClose={() => setConfirmer(false)} fullWidth maxWidth="xs">
        <DialogTitle>{libelleRemplacer}</DialogTitle>
        <DialogContent>
          <Typography>{t('devoirsFichier.confirmerRemplacement', { nom: existant?.nom ?? '' })}</Typography>
        </DialogContent>
        <DialogActions>
          <Button sx={cible} onClick={() => { setConfirmer(false); setFichier(null); }}>{t('devoirsFichier.annuler')}</Button>
          <Button variant="contained" sx={cible} onClick={lancer}>{t('devoirsFichier.remplacer')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
