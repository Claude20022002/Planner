/**
 * Pastille du verdict qui suit le pointeur pendant le glisser (EDT-09 P1, pas 3 ; plan § 4.4, point 5) : le mot du
 * verdict et la raison courte. Une seule, déplacée par `transform`, sans animation. Les positions viennent des
 * gestes (pas 4) : sous le pointeur, ou à côté de la case au clavier. Décorative pour les lecteurs d'écran : la case
 * atteinte dit déjà son verdict par son mot.
 */
const DECALAGE = { x: 14, y: 18 };

export default function PastilleVerdict({ etat, texte, x, y }) {
  if (!etat || !texte || x == null || y == null) return null;
  return (
    <div className="tdj-pastille" data-verdict={etat} aria-hidden="true"
      style={{ transform: `translate(${Math.round(x + DECALAGE.x)}px, ${Math.round(y + DECALAGE.y)}px)` }}>
      {texte}
    </div>
  );
}
