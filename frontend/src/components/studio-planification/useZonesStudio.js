/** Parcourt les régions du studio et rend le focus au dernier élément visité. */
import { useRef } from 'react';

const ZONES = ['bandeau', 'indicateurs', 'grille', 'volet', 'suivi'];
const EDITABLE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="combobox"]';
const FOCUS = 'button:not(:disabled), input:not(:disabled), [tabindex="0"]';

const visible = (element) => Boolean(element?.getClientRects().length && !element.closest('[hidden], [inert]'));

export default function useZonesStudio(onSemaine) {
  const derniers = useRef(new Map());

  const surTouche = (e) => {
    const { currentTarget, target } = e;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !currentTarget.contains(target) || target.closest('dialog, [role="dialog"]')) return;
    if ((e.key === 'PageUp' || e.key === 'PageDown') && !e.shiftKey && !target.closest(EDITABLE)) {
      e.preventDefault();
      onSemaine(e.key === 'PageUp' ? -7 : 7);
      return;
    }
    if (e.key !== 'F6') return;
    const zones = ZONES.map((nom) => currentTarget.querySelector(`[data-zone-studio="${nom}"]`)).filter(visible);
    if (!zones.length) return;
    const indice = zones.findIndex((zone) => zone.contains(target));
    if (indice >= 0) derniers.current.set(zones[indice].dataset.zoneStudio, target);
    const pas = e.shiftKey ? -1 : 1;
    const depart = indice < 0 && e.shiftKey ? 0 : indice;
    const zone = zones[(depart + pas + zones.length) % zones.length];
    const dernier = derniers.current.get(zone.dataset.zoneStudio);
    const principal = zone.querySelector('section, [role="region"]') ?? zone;
    const dansLaGrille = zone.querySelector('[role="grid"] [tabindex="0"]');
    const cible = zone.contains(dernier) && visible(dernier) && !dernier.disabled
      ? dernier
      : dansLaGrille ?? [...zone.querySelectorAll(FOCUS)].find(visible) ?? principal;
    if (!cible.matches(FOCUS)) cible.tabIndex = -1;
    e.preventDefault();
    cible.focus();
  };

  return surTouche;
}
