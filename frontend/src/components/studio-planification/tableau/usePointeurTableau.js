/**
 * Glisser d'une carte du tableau du jour à la souris ou au stylet (EDT-09 P1, pas 4), Pointer Events sans dépendance :
 * au-delà du seuil de `glisser.js`, la carte est saisie ; la case sous le pointeur devient la case atteinte et la
 * pastille suit, une fois par image ; au lâcher, la case sous le pointeur reçoit la dépose, sinon le geste renonce. Le
 * clic que le navigateur envoie après le lâcher est avalé (`clicApresGeste.js`). Le doigt garde le défilement.
 */
import { useCallback, useEffect, useRef } from 'react';
import { avalerClicApresGeste } from '../clicApresGeste.js';
import { caseSousPointeur, depasseSeuil } from '../glisser.js';

export default function usePointeurTableau({
  racine, modele, peutEcrire, geste, saisissables, saisir, deposer, renoncer, setPointeur, setPremiere,
}) {
  const cadre = useRef(0);

  const surPointeurBas = useCallback((e) => {
    if (!peutEcrire || e.button !== 0 || e.pointerType === 'touch' || !modele) return;
    const carte = e.target.closest?.('.tdj-carte[data-seance]');
    const cle = carte?.closest('[data-case]')?.getAttribute('data-case');
    const seance = saisissables(modele.cases.get(cle)).find((s) => String(s.id_affectation) === carte?.getAttribute('data-seance'));
    if (!seance) return;
    geste.current = { seance, cle, x: e.clientX, y: e.clientY, id: e.pointerId, actif: false };
  }, [peutEcrire, modele, geste, saisissables]);

  useEffect(() => {
    if (!peutEcrire) return undefined;
    const bouger = (e) => {
      const g = geste.current;
      if (!g || e.pointerId !== g.id) return;
      if (!g.actif && !depasseSeuil(e.clientX - g.x, e.clientY - g.y)) return;
      if (!g.actif) {
        g.actif = true;
        saisir(g.seance, g.cle);
      }
      // Une mise à jour par image : la pastille suit sans rendre le tableau à chaque mouvement
      cancelAnimationFrame(cadre.current);
      const { clientX: x, clientY: y } = e;
      cadre.current = requestAnimationFrame(() => {
        setPointeur({ x, y });
        const sous = caseSousPointeur(x, y, racine.current);
        if (sous) setPremiere(sous);
      });
    };
    const lacher = (e) => {
      const g = geste.current;
      if (!g || e.pointerId !== g.id) return;
      geste.current = null;
      cancelAnimationFrame(cadre.current);
      if (!g.actif) return;
      avalerClicApresGeste();
      const cle = e.type === 'pointerup' ? caseSousPointeur(e.clientX, e.clientY, racine.current) : null;
      if (!cle || deposer(cle) === 'ignorer') renoncer();
    };
    window.addEventListener('pointermove', bouger);
    window.addEventListener('pointerup', lacher);
    window.addEventListener('pointercancel', lacher);
    return () => {
      window.removeEventListener('pointermove', bouger);
      window.removeEventListener('pointerup', lacher);
      window.removeEventListener('pointercancel', lacher);
    };
  }, [peutEcrire, racine, geste, saisir, deposer, renoncer, setPointeur, setPremiere]);

  return surPointeurBas;
}
