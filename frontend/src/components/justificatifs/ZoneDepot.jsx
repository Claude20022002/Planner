/**
 * Choix et envoi d'un fichier de justificatif (VSC-03a, lot 3) : photo ou PDF, poids montré avant l'envoi,
 * une photo trop lourde réduite dans le navigateur. Après un refus du serveur, le fichier choisi et la sélection
 * sont gardés (RI-32) et le message dit quoi faire. Rien ne part en arrière-plan : l'envoi se relance d'un geste.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Typography } from '@mui/material';
import { AddAPhoto, AttachFile } from '@mui/icons-material';
import { avisFichier, cleErreur, poidsLisible } from './regles';
import { ImageTropLourde, doitReduire, reduireImage } from '../../utils/reduireImage';

const cible = { minHeight: 44 };

/**
 * @param {(blob: Blob) => Promise<unknown>} envoyer envoie le fichier ; rejette avec l'erreur de l'API
 * @param {() => void} [onEnvoye] appelé après un envoi réussi
 */
export default function ZoneDepot({ envoyer, onEnvoye, libelleEnvoyer, desactive = false, raisonDesactive = null }) {
  const { t } = useTranslation();
  const unites = { ko: t('justificatifs.ko'), mo: t('justificatifs.mo') };
  const [fichier, setFichier] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [etape, setEtape] = useState(null);

  const choisir = (e) => {
    const choisi = e.target.files?.[0] ?? null;
    e.target.value = '';
    setFichier(choisi);
    setErreur(choisi ? avisFichier(choisi) : null);
  };

  const lancer = async () => {
    if (!fichier || erreur || etape) return;
    setErreur(null);
    try {
      let blob = fichier;
      if (doitReduire(fichier)) {
        setEtape('reduction');
        blob = await reduireImage(fichier);
      }
      setEtape('envoi');
      await envoyer(blob);
      setFichier(null);
      onEnvoye?.();
    } catch (e) {
      setErreur(e instanceof ImageTropLourde ? 'tropLourd' : cleErreur(e));
    } finally {
      setEtape(null);
    }
  };

  const occupe = Boolean(etape);
  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button component="label" variant={fichier ? 'outlined' : 'contained'} startIcon={<AttachFile />} sx={cible} disabled={occupe}>
          {t('justificatifs.depot.choisir')}
          <input hidden type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={choisir} />
        </Button>
        <Button component="label" variant="outlined" startIcon={<AddAPhoto />} sx={cible} disabled={occupe}>
          {t('justificatifs.depot.photo')}
          <input hidden type="file" accept="image/*" capture="environment" onChange={choisir} />
        </Button>
      </Box>
      <Typography variant="caption" color="text.secondary">{t('justificatifs.depot.aide')}</Typography>
      {fichier && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
          <Typography variant="body2">{t('justificatifs.depot.choisi', { poids: poidsLisible(fichier.size, unites) })}</Typography>
          <Button size="small" sx={cible} onClick={() => { setFichier(null); setErreur(null); }} disabled={occupe}>{t('justificatifs.depot.enlever')}</Button>
        </Box>
      )}
      {erreur && <Typography role="alert" color="error">{t(`justificatifs.erreurs.${erreur}`)}</Typography>}
      {etape && <Typography role="status">{t(`justificatifs.depot.${etape}`)}</Typography>}
      {desactive && raisonDesactive && <Typography variant="body2" color="text.secondary">{raisonDesactive}</Typography>}
      <Box>
        <Button variant="contained" sx={cible} onClick={lancer} disabled={!fichier || Boolean(erreur) || occupe || desactive}>
          {libelleEnvoyer ?? t('justificatifs.depot.envoyer')}
        </Button>
      </Box>
    </Box>
  );
}
