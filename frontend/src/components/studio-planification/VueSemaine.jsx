/**
 * La semaine d'une entité dans le studio (EDT-09 E2, E3b) : aide, navigation, détail, glisser. Zone de 700 px ou
 * plus : grille ; en dessous : liste. Le verdict pendant le geste vient du jeu plus le lot. Pointer Events :
 * seuil de 4 px, capture, `elementFromPoint` pour la case (le module `glisser.js` est chargé à part).
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import DeplacerVers from './DeplacerVers.jsx';
import DetailCreneau from './DetailCreneau.jsx';
import ForcageStudio from './ForcageStudio.jsx';
import { avalerClicApresGeste } from './clicApresGeste.js';
import GrilleSemaine from './GrilleSemaine.jsx';
import ListeSemaine from './ListeSemaine.jsx';
import MenuSeance from './MenuSeance.jsx';
import { titreDeLaCase } from './messagesStudio.js';
import { cleActiveDans } from './navigationGrille.js';
import useNavigationGrille from './useNavigationGrille.js';
import useZoneEtroite from './useZoneEtroite.js';

export default function VueSemaine({
  modele, jeu, libelles, vue, idTitre, choisie, verdicts, lent, onChoisir, onAnnonce, raisons,
  peutEcrire, saisie, onSaisir, onDeposer, forcage, onForcer, onRenoncerForcage,
}) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification.grille' });
  const { ref, etroite } = useZoneEtroite();
  const deposerClic = (laCase, verdict = verdicts?.get(`${laCase.date}|${laCase.ligne}`), salle) => {
    if (peutEcrire && choisie && onDeposer?.(choisie, laCase, verdict, salle)?.action === 'poser') nav.choisir(null);
  };
  const nav = useNavigationGrille({ modele, choisie, onChoisir, peutEcrire, onDeposer: deposerClic, enUneColonne: etroite });
  const choisirParNav = nav.choisir;
  const idAide = useId();
  const [detail, setDetail] = useState(null);
  const [menu, setMenu] = useState(null);
  const [destination, setDestination] = useState(null);
  const ouvrirMenu = useCallback((seance, ancre, position) => setMenu({ seance, ancre, position }), []);
  const ouvrirDestination = (seance, salleSeulement = false) => {
    setMenu(null);
    nav.choisir(seance);
    setDestination({ seance, salleSeulement });
  };
  const geste = useRef(null);
  const onDetail = useCallback((laCase, verdict, liste) => setDetail({ laCase, verdict, liste }), []);

  const saisir = useCallback((e, seance) => {
    if (!peutEcrire || e.button !== 0 || (etroite && e.pointerType === 'touch')) return;
    geste.current = { seance, x: e.clientX, y: e.clientY, id: e.pointerId, actif: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }, [peutEcrire, etroite]);

  useEffect(() => {
    if (!peutEcrire) return undefined;
    const bouger = (e) => {
      const g = geste.current;
      if (!g || e.pointerId !== g.id) return;
      if (!g.actif && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 4) return;
      // Par la navigation, comme au clavier : le focus passe à la case de la séance, Échap et les flèches répondent
      if (!g.actif) { g.actif = true; onSaisir?.(g.seance); choisirParNav(g.seance); }
    };
    const lacher = (e) => {
      const g = geste.current;
      if (!g || e.pointerId !== g.id) return;
      geste.current = null;
      if (!g.actif) return;
      // La carte a capturé le pointeur : le clic qu'elle reçoit au lâcher rechoisirait la séance (clicApresGeste.js)
      avalerClicApresGeste();
      const sous = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-case]');
      const cle = sous?.getAttribute('data-case');
      const laCase = cle ? modele.cases.get(cle) : null;
      const verdict = cle ? verdicts?.get(cle) : null;
      if (laCase) {
        if (onDeposer?.(g.seance, laCase, verdict)?.action === 'poser') choisirParNav(null);
      }
      else onSaisir?.(null);
    };
    const annuler = (e) => {
      if (geste.current?.id !== e.pointerId) return;
      if (geste.current.actif) onSaisir?.(null);
      geste.current = null;
    };
    window.addEventListener('pointermove', bouger);
    window.addEventListener('pointerup', lacher);
    window.addEventListener('pointercancel', annuler);
    return () => {
      window.removeEventListener('pointermove', bouger);
      window.removeEventListener('pointerup', lacher);
      window.removeEventListener('pointercancel', annuler);
    };
  }, [peutEcrire, modele, verdicts, choisirParNav, onSaisir, onDeposer]);

  const propsDeLaCase = (cle) => {
    const laCase = modele.cases.get(cle);
    return {
      laCase, actif: cleActiveDans(nav.cleActive, laCase), refDe: nav.refDe, surFocus: nav.surFocus, choisir: nav.choisir,
      choisie, verdict: verdicts?.get(cle), lent, libelles, vue, onAnnonce, raisons, onDetail,
      peutEcrire, saisie, onSaisir: saisir, onDeposer: deposerClic, onMenu: ouvrirMenu,
    };
  };
  const Forme = etroite ? ListeSemaine : GrilleSemaine;
  return (
    <Box ref={ref} sx={{ minInlineSize: 0 }} data-forme={etroite ? 'liste' : 'grille'}>
      <Typography id={idAide} variant="body2" sx={{ color: 'text.secondary', marginBlockEnd: 1 }}>
        {peutEcrire ? t('aideEcrire') : t('aide')}
      </Typography>
      {peutEcrire && choisie && !saisie && (
        <Button
          aria-haspopup="menu" aria-expanded={Boolean(menu)} sx={{ minBlockSize: 44, marginBlockEnd: 1 }}
          onClick={(e) => ouvrirMenu(choisie, e.currentTarget)}
        >
          {raisons.t('studioPlanification.menuSeance.titre')}
        </Button>
      )}
      <Forme modele={modele} idTitre={idTitre} idAide={idAide} nav={nav} propsDeLaCase={propsDeLaCase} />
      {peutEcrire && <MenuSeance
        menu={menu} onFermer={() => setMenu(null)} onDeplacer={ouvrirDestination}
        onSalle={(seance) => ouvrirDestination(seance, true)}
      />}
      {destination && (
        <DeplacerVers
          jeu={jeu} libelles={libelles} modele={modele} {...destination} raisons={raisons}
          onFermer={() => { setDestination(null); nav.choisir(destination.seance); }}
          onDeposer={(laCase, verdict, salle) => { setDestination(null); deposerClic(laCase, verdict, salle); }}
        />
      )}
      <ForcageStudio ouvert={Boolean(forcage)} onConfirmer={(justification) => {
          if (!onForcer(justification)) return false;
          nav.choisir(null);
          return true;
        }} onRenoncer={() => { onRenoncerForcage(); if (choisie) nav.choisir(choisie); }} />
      <DetailCreneau
        ouvert={Boolean(detail)} raisons={detail?.liste ?? []} formater={raisons.formater} onFermer={() => setDetail(null)}
        titre={detail ? titreDeLaCase(raisons.t, i18n.language, detail.laCase, detail.verdict.verdict) : ''}
      />
    </Box>
  );
}
