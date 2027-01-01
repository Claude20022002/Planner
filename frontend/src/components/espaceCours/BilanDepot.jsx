import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { bilanDe, ETATS } from './lotDepot';

const libelleEtat = (t, ligne) => {
  if (ligne.etat === ETATS.PUBLIE) return t('depotSupports.publie');
  if (ligne.etat === ETATS.BROUILLON) return t('depotSupports.brouillon');
  if (ligne.etat === ETATS.REFUSE) return t('depotSupports.refuse');
  if (ligne.etat === ETATS.A_VERIFIER) return t('depotSupports.aVerifier');
  if (ligne.etat === ETATS.ENVOI) return t('depotSupports.enCours', { nom: ligne.nom, progression: ligne.progression });
  return t('depotSupports.envoi');
};

const raisonDe = (t, ligne) => {
  if (ligne.raison === 'tropGros') return t('depotSupports.tropGros', { nom: ligne.nom });
  if (ligne.raison === 'masqueEchoue') return t('depotSupports.masqueEchoue');
  if (ligne.etat === ETATS.A_VERIFIER) return t('depotSupports.aVerifierAide');
  return ligne.raison;
};

const texteDePause = (t, lot) => {
  if (lot.pause === 'reseau') return t('depotSupports.pauseReseau');
  if (lot.pause === 'quota') return t('depotSupports.pauseQuota');
  if (lot.pause === 'arret') return t('depotSupports.pauseArret');
  if (lot.pause === 'serveur') return t('depotSupports.pauseServeur');
  if (lot.pause === 'stockage' || lot.pause === 'delai' || lot.pause === 'occupe') {
    return lot.messagePause || t('depotSupports.pauseServeur');
  }
  return null;
};

/**
 * Bilan d'un lot de dépôt : progression, publiés, refusés, à vérifier. Reste affiché pendant
 * le rechargement de la classe. Le focus arrive ici après le choix des fichiers.
 */
export default function BilanDepot({ lot, peutArreter, onArreter, onReprendre, onAbandonner }) {
  const { t } = useTranslation();
  const cadre = useRef(null);
  const bilan = bilanDe(lot);
  const pause = lot?.etat === 'pause';
  const fini = lot?.etat === 'termine' || pause;
  const vu = useRef(null);

  useEffect(() => {
    if (!lot) {
      vu.current = null;
      return;
    }
    const cle = `${lot.debut ?? ''}-${lot.lignes.length}-${lot.brouillon}`;
    if (vu.current !== cle && lot.etat === 'envoi') {
      vu.current = cle;
      cadre.current?.focus();
    }
  }, [lot]);

  if (!lot) return null;

  const textePause = texteDePause(t, lot);
  const rendreFocus = () => cadre.current?.focus();

  return (
    <Box
      ref={cadre}
      tabIndex={-1}
      role="region"
      aria-labelledby="bilan-depot-titre"
      sx={{
        mb: 2,
        p: 1.5,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
      }}
    >
      <Typography id="bilan-depot-titre" component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>
        {t('depotSupports.bilan')}
      </Typography>
      <Typography role="status" aria-live="polite" variant="body2" sx={{ mt: 0.5 }}>
        {fini
          ? t('depotSupports.resume', {
            arrives: bilan.publies.length + bilan.brouillons.length,
            refuses: bilan.refuses.length,
            aVerifier: bilan.aVerifier.length,
          })
          : t('depotSupports.envoi')}
      </Typography>
      {textePause && (
        <Typography variant="body2" sx={{ mt: 0.5 }}>{textePause}</Typography>
      )}
      {lot.pause === 'quota' && lot.messagePause && lot.messagePause !== textePause && (
        <Typography variant="body2" sx={{ mt: 0.5 }}>{lot.messagePause}</Typography>
      )}
      <Stack component="ul" spacing={1} sx={{ mt: 1, paddingInlineStart: 2 }}>
        {lot.lignes.map((ligne) => (
          <Box component="li" key={ligne.cle}>
            <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
              {ligne.nom}
              {' · '}
              {libelleEtat(t, ligne)}
            </Typography>
            {ligne.etat === ETATS.ENVOI && (
              <LinearProgress
                variant="determinate"
                value={ligne.progression}
                aria-label={ligne.nom}
                sx={{ mt: 0.5 }}
              />
            )}
            {(ligne.etat === ETATS.REFUSE || ligne.etat === ETATS.A_VERIFIER) && (
              <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{raisonDe(t, ligne)}</Typography>
            )}
          </Box>
        ))}
      </Stack>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
        {peutArreter && lot.etat === 'envoi' && (
          <Button
            type="button"
            onClick={() => {
              rendreFocus();
              onArreter();
            }}
            sx={{ textTransform: 'none', minHeight: 44 }}
          >
            {t('depotSupports.arreter')}
          </Button>
        )}
        {pause && bilan.restants.length > 0 && (
          <Button
            type="button"
            variant="contained"
            onClick={() => {
              rendreFocus();
              onReprendre();
            }}
            sx={{ textTransform: 'none', minHeight: 44 }}
          >
            {t('depotSupports.reprendre')}
          </Button>
        )}
        {pause && bilan.restants.length > 0 && (
          <Button
            type="button"
            onClick={() => {
              rendreFocus();
              onAbandonner();
            }}
            sx={{ textTransform: 'none', minHeight: 44 }}
          >
            {t('depotSupports.abandonner')}
          </Button>
        )}
      </Box>
      {pause && bilan.restants.length > 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{t('depotSupports.reprendreAide')}</Typography>
      )}
    </Box>
  );
}
