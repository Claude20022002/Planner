/**
 * Une case (jour, bande) de la grille du studio (EDT-09 E2, E3b). Avant le choix, les séances portent le focus ;
 * après, la case le porte et montre son verdict. `data-case` sert au glisser. Un dépôt ou un second clic pose la
 * séance si le compte écrit. Maj+F10 donne le détail des raisons. Case mémorisée.
 */
import { memo } from 'react';
import { Box, Tooltip, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import CarteSeance from './CarteSeance.jsx';
import CreneauVerdict from './CreneauVerdict.jsx';

const focusVisible = { '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: -3 } };

function CaseGrille({
  laCase, actif, refDe, surFocus, choisir, choisie, verdict, lent, libelles, vue, onAnnonce, raisons, onDetail,
  peutEcrire, saisie, onSaisir, onDeposer, onMenu,
}) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.grille' });
  const cle = laCase && `c${laCase.date}|${laCase.ligne}`;
  const cleCase = laCase && `${laCase.date}|${laCase.ligne}`;
  const focusable = Boolean(choisie && laCase);
  const etat = verdict?.verdict ?? (lent ? 'calcul' : null);
  const ici = focusable ? raisons.raisons(verdict) : [];
  const ouvrir = () => ici.length && onDetail(laCase, verdict, ici);
  const deposerIci = () => {
    if (peutEcrire && choisie && laCase && onDeposer) onDeposer(laCase, verdict);
  };
  const menuDeLaCarte = (e, auClavier = false) => {
    if (!peutEcrire || !onMenu) return false;
    const ancre = e.target.closest('[data-seance]');
    const seance = ancre && laCase?.seances.find((s) => String(s.id_affectation) === ancre.dataset.seance);
    if (!seance) return false;
    e.preventDefault();
    onMenu(seance, ancre, auClavier ? null : { top: e.clientY, left: e.clientX });
    return true;
  };
  const caseRendue = (
    <Box
      role="gridcell"
      data-case={cleCase || undefined}
      data-verdict={choisie && etat ? etat : undefined}
      ref={focusable ? refDe(cle) : undefined}
      tabIndex={focusable ? (actif === cle ? 0 : -1) : undefined}
      onFocus={focusable ? (e) => e.target === e.currentTarget && (surFocus(cle), onAnnonce(laCase, etat)) : undefined}
      aria-keyshortcuts={focusable ? 'Enter Shift+F10' : (peutEcrire && laCase?.seances.length ? 'Shift+F10 ContextMenu' : undefined)}
      onContextMenu={peutEcrire ? menuDeLaCarte : undefined}
      onKeyDown={(e) => {
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        const raccourciMenu = (e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu';
        if (raccourciMenu && menuDeLaCarte(e, true)) return;
        if (!ici.length || e.target !== e.currentTarget) return;
        if ((e.key === 'F10' && e.shiftKey) || (!peutEcrire && e.key === 'Enter' && !e.shiftKey)) {
          e.preventDefault();
          ouvrir();
        }
      }}
      onClick={() => {
        if (peutEcrire && choisie && laCase) deposerIci();
        else if (ici.length) ouvrir();
      }}
      sx={{ padding: 0.5, display: 'grid', gap: 0.5, alignContent: 'start', minBlockSize: 56, ...focusVisible }}
    >
      {!laCase && <Typography variant="caption" sx={{ color: 'text.disabled', padding: 0.5 }}>{t('pasDeCreneau')}</Typography>}
      {choisie && etat && <CreneauVerdict etat={etat} />}
      {laCase && laCase.seances.length === 0 && !choisie && (
        <Typography variant="caption" sx={{ color: 'text.secondary', padding: 0.5 }}>{t('caseVide')}</Typography>
      )}
      {laCase?.seances.map((s) => (
        <CarteSeance
          key={s.id_affectation} seance={s} libelles={libelles} vue={vue} peutEcrire={peutEcrire}
          actif={!choisie && actif === `s${s.id_affectation}`}
          choisie={choisie?.id_affectation === s.id_affectation}
          saisie={saisie?.id_affectation === s.id_affectation}
          ref={choisie ? undefined : refDe(`s${s.id_affectation}`)}
          onFocus={() => !choisie && surFocus(`s${s.id_affectation}`)}
          onPointerDown={(e) => onSaisir?.(e, s)}
          onClick={(e) => {
            e.stopPropagation();
            if (peutEcrire && choisie) {
              e.currentTarget.closest('[role="gridcell"]')?.focus();
              deposerIci();
            } else choisir(s);
          }}
        />
      ))}
    </Box>
  );
  const titre = ici.length ? `${raisons.courte(verdict)} · ${raisons.t(peutEcrire ? 'studioPlanification.detail.ouvrir' : 'studioPlanification.detail.ouvrirLecture')}` : '';
  return <Tooltip title={titre} describeChild disableInteractive>{caseRendue}</Tooltip>;
}

export default memo(CaseGrille);
