/**
 * La seule bulle du tableau du jour (EDT-09 P1, pas 3 ; RI-38) : sous la case survolée ou atteinte au clavier, le
 * mot du verdict et sa raison courte, la même phrase que la pastille et le détail. Une seule pour tout le tableau,
 * déplacée par `transform` (pas une bulle par case : leçon des mesures d'E2). Coordonnées physiques, celles de
 * `getBoundingClientRect`, valables aussi en arabe.
 */
export default function BulleTableau({ id, position, texte }) {
  if (!position || !texte) return null;
  return (
    <div id={id} role="tooltip" className="tdj-bulle" style={{ transform: `translate(${Math.round(position.x)}px, ${Math.round(position.y)}px)` }}>
      {texte}
    </div>
  );
}
