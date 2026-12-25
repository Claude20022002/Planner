/** Fenêtre de déplacement vers un créneau de la semaine, trié selon le verdict local. */
import { useEffect, useId, useRef, useState } from 'react';
import { Box, Button, List, ListItem, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { choixDeCreneaux } from './choixDeplacer.js';
import CreneauVerdict from './CreneauVerdict.jsx';
import { dateCourte, nomDuJour } from './formats.js';

export default function DeplacerVers({ jeu, modele, seance, raisons, onFermer, onDeposer }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification' });
  const idTitre = useId();
  const dialogue = useRef(null);
  const [choix, setChoix] = useState(null);

  useEffect(() => {
    const element = dialogue.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    const calcul = new AbortController();
    choixDeCreneaux(jeu, modele.cases, seance, calcul.signal).then((resultat) => {
      if (resultat && !calcul.signal.aborted) setChoix(resultat);
    });
    return () => calcul.abort();
  }, [jeu, modele, seance]);

  return (
    <Box
      component="dialog" ref={dialogue} aria-labelledby={idTitre}
      onCancel={(e) => { e.preventDefault(); onFermer(); }}
      sx={{
        inlineSize: 'min(36rem, calc(100% - 2rem))', maxBlockSize: 'calc(100dvh - 2rem)',
        color: 'text.primary', backgroundColor: 'background.paper', border: 1, borderColor: 'divider',
        borderRadius: 2, padding: 2, '&::backdrop': { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
      }}
    >
      <Typography component="h2" variant="h6" id={idTitre}>{t('menuSeance.deplacer')}</Typography>
      <Button onClick={onFermer} sx={{ minBlockSize: 44 }}>{t('detail.fermer')}</Button>
      {choix === null && <Typography role="status">{t('verdict.calcul')}</Typography>}
      {choix && (
        <List disablePadding aria-label={t('zones.grille')}>
          {choix.map(({ cle, laCase, verdict }, index) => {
            const jour = t('grille.jour', { jour: nomDuJour(laCase.date, i18n.language), date: dateCourte(laCase.date, i18n.language) });
            const heures = t('grille.heures', { debut: laCase.heure_debut, fin: laCase.heure_fin });
            const raison = raisons.courte(verdict);
            const idVerdict = `${idTitre}-${index}`;
            return (
              <ListItem
                key={cle} disableGutters
                sx={{ display: 'grid', justifyItems: 'start', gap: 0.5, borderBlockEnd: 1, borderColor: 'divider' }}
              >
                {verdict.verdict === 'actuel' ? <Typography variant="body2">{jour}, {heures}</Typography> : (
                  <Button
                    type="button" variant="outlined" aria-describedby={idVerdict}
                    sx={{ minBlockSize: 44, justifyContent: 'start', textAlign: 'start' }}
                    onClick={() => onDeposer(laCase, verdict)}
                  >
                    {jour}, {heures}
                  </Button>
                )}
                <Box id={idVerdict}>
                  <CreneauVerdict etat={verdict.verdict} />
                  {raison && <Typography variant="body2">{raison}</Typography>}
                </Box>
              </ListItem>
            );
          })}
        </List>
      )}
    </Box>
  );
}
