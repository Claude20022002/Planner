/** Fenêtre de déplacement et de changement de salle, avec les verdicts du jeu et du lot. */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Box, Button, FormControlLabel, List, ListItem, Radio, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { choixDeCreneaux, choixDeSalles } from './choixDeplacer.js';
import CreneauVerdict from './CreneauVerdict.jsx';
import { dateCourte, nomDuJour } from './formats.js';
import { estLaCaseDeLaSeance, indexerJeu } from './verdictsGrille.js';

export default function DeplacerVers({ jeu, libelles, modele, seance, salleSeulement, raisons, onFermer, onDeposer }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification' });
  const idTitre = useId();
  const idSalles = useId();
  const idRaisonSalle = useId();
  const dialogue = useRef(null);
  const [cle, setCle] = useState(() => [...modele.cases].find(([, c]) => estLaCaseDeLaSeance(seance, c))?.[0]);
  const [salle, setSalle] = useState(seance.id_salle ?? null);
  const [resultat, setResultat] = useState(null);
  const index = useMemo(() => indexerJeu(jeu), [jeu]);
  const laCase = modele.cases.get(cle);
  const salles = useMemo(() => choixDeSalles({ index, jeu, libelles, seance, laCase, langue: i18n.language }), [
    index, jeu, libelles, seance, laCase, i18n.language,
  ]);
  const salleChoisie = salles.find((option) => option.id === salle);
  const choix = resultat?.salle === salle ? resultat.choix : null;
  const verdict = salleSeulement ? salleChoisie?.verdict : choix?.find((option) => option.cle === cle)?.verdict;
  const changer = Boolean(verdict && (salleSeulement ? salle !== seance.id_salle : verdict.verdict !== 'actuel'));
  const titre = t(salleSeulement ? 'menuSeance.salle' : 'menuSeance.deplacer');

  useEffect(() => {
    const element = dialogue.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (salleSeulement) return undefined;
    const calcul = new AbortController();
    choixDeCreneaux({ index, jeu, cases: modele.cases, seance, salle, signal: calcul.signal }).then((options) => {
      if (options && !calcul.signal.aborted) setResultat({ salle, choix: options });
    });
    return () => calcul.abort();
  }, [index, jeu, modele, seance, salle, salleSeulement]);

  const lireCreneau = (c) => {
    const jour = t('grille.jour', { jour: nomDuJour(c.date, i18n.language), date: dateCourte(c.date, i18n.language) });
    return `${jour}, ${t('grille.heures', { debut: c.heure_debut, fin: c.heure_fin })}`;
  };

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
      <Typography component="h2" variant="h6" id={idTitre}>{titre}</Typography>
      <Stack component="form" spacing={2} onSubmit={(e) => { e.preventDefault(); if (changer) onDeposer(laCase, verdict, salle); }}>
        {salleSeulement && laCase && <Typography>{lireCreneau(laCase)}</Typography>}
        <Stack spacing={0.5}>
          <Typography component="label" htmlFor={idSalles}>{t('menuSeance.libelleSalle')}</Typography>
          <Box
            component="select" id={idSalles} value={salle ?? ''} aria-describedby={salleChoisie ? idRaisonSalle : undefined}
            onChange={(e) => setSalle(e.target.value === '' ? null : Number(e.target.value))}
            sx={{
              minBlockSize: 44, border: 1, borderColor: 'divider', borderRadius: 1, paddingInline: 1,
              color: 'text.primary', backgroundColor: 'background.paper', font: 'inherit',
            }}
          >
            {seance.id_salle == null && <option value="">{t('seance.sansSalle')}</option>}
            {seance.id_salle != null && !salles.some((s) => s.id === seance.id_salle) && (
              <option value={seance.id_salle}>{t('menuSeance.salleActuelle')}</option>
            )}
            {salles.map((option) => (
              <option key={option.id} value={option.id}>{option.nom}, {t(`verdict.${option.verdict.verdict}`)}</option>
            ))}
          </Box>
          {salleChoisie && (
            <Box id={idRaisonSalle}>
              <CreneauVerdict etat={salleChoisie.verdict.verdict} />
              {raisons.courte(salleChoisie.verdict) && <Typography variant="body2">{raisons.courte(salleChoisie.verdict)}</Typography>}
            </Box>
          )}
        </Stack>
        {!salleSeulement && (
          <Box component="fieldset" sx={{ minInlineSize: 0, margin: 0, padding: 0, border: 0 }}>
            <Typography component="legend">{t('menuSeance.libelleCreneau')}</Typography>
            {choix === null && <Typography role="status">{t('verdict.calcul')}</Typography>}
            {choix && (
              <List disablePadding>
                {choix.map((option, rang) => {
                  const idVerdict = `${idTitre}-${rang}`;
                  const raison = raisons.courte(option.verdict);
                  return (
                    <ListItem
                      key={option.cle} disableGutters
                      sx={{ display: 'grid', justifyItems: 'start', borderBlockEnd: 1, borderColor: 'divider' }}
                    >
                      <FormControlLabel
                        label={lireCreneau(option.laCase)}
                        control={<Radio name={idTitre} checked={cle === option.cle} onChange={() => setCle(option.cle)}
                          slotProps={{ input: { 'aria-describedby': idVerdict } }} />}
                        sx={{ minBlockSize: 44, marginInline: 0 }}
                      />
                      <Box id={idVerdict} sx={{ marginInlineStart: 5 }}>
                        <CreneauVerdict etat={option.verdict.verdict} />
                        {raison && <Typography variant="body2">{raison}</Typography>}
                      </Box>
                    </ListItem>
                  );
                })}
              </List>
            )}
          </Box>
        )}
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          <Button type="button" onClick={onFermer} sx={{ minBlockSize: 44 }}>{t('detail.fermer')}</Button>
          <Button type="submit" variant="contained" disabled={!changer} sx={{ minBlockSize: 44 }}>{t('menuSeance.ajouter')}</Button>
        </Stack>
      </Stack>
    </Box>
  );
}
