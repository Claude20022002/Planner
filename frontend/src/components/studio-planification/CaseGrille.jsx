/**
 * Une case (jour, bande) de la grille du studio (EDT-09 E2). Avant le choix d'une séance, ses séances portent le
 * focus ; après, la case elle-même le porte et montre son verdict (icône et mot). Sans créneau ce jour-là, la case
 * le dit et ne reçoit jamais le focus.
 */
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import CarteSeance from './CarteSeance.jsx';
import CreneauVerdict from './CreneauVerdict.jsx';

const focusVisible = { '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: -3 } };

export default function CaseGrille({ laCase, nav, choisie, verdict, lent, libelles, vue, onAnnonce }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.grille' });
  const cle = laCase && `c${laCase.date}|${laCase.ligne}`;
  const focusable = Boolean(choisie && laCase);
  const etat = verdict?.verdict ?? (lent ? 'calcul' : null);
  return (
    <Box
      role="gridcell"
      ref={focusable ? nav.refDe(cle) : undefined}
      tabIndex={focusable ? (nav.cleActive === cle ? 0 : -1) : undefined}
      onFocus={focusable ? (e) => e.target === e.currentTarget && (nav.surFocus(cle), onAnnonce(laCase, etat)) : undefined}
      sx={{ padding: 0.5, display: 'grid', gap: 0.5, alignContent: 'start', minBlockSize: 56, ...focusVisible }}
    >
      {!laCase && <Typography variant="caption" sx={{ color: 'text.disabled', padding: 0.5 }}>{t('pasDeCreneau')}</Typography>}
      {choisie && etat && <CreneauVerdict etat={etat} />}
      {laCase && laCase.seances.length === 0 && !choisie && (
        <Typography variant="caption" sx={{ color: 'text.secondary', padding: 0.5 }}>{t('caseVide')}</Typography>
      )}
      {laCase?.seances.map((s) => (
        <CarteSeance
          key={s.id_affectation} seance={s} libelles={libelles} vue={vue}
          actif={!choisie && nav.cleActive === `s${s.id_affectation}`}
          choisie={choisie?.id_affectation === s.id_affectation}
          ref={choisie ? undefined : nav.refDe(`s${s.id_affectation}`)}
          onFocus={() => !choisie && nav.surFocus(`s${s.id_affectation}`)}
          onClick={() => nav.choisir(s)}
        />
      ))}
    </Box>
  );
}
