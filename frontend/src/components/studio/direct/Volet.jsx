/**
 * Volet du tableau des départs : une lettre de réponse, un rang ou un caractère du code. Les trois ont
 * la même forme. `genre` : « bon » (bonne réponse), « premier » (vainqueur).
 */
export default function Volet({ children, genre = '', n = 0, ...reste }) {
  return (
    <span className={`volet ${genre}`} style={{ '--n': n }} {...reste}>
      {children}
    </span>
  );
}

/** Code d'accès, un volet par caractère ; un lecteur d'écran l'épelle. */
export function CodeEnVolets({ code, libelle, bascule = false }) {
  return (
    <div className={bascule ? 'code bascule' : 'code'} role="img" aria-label={`${libelle} ${[...code].join(' ')}`}>
      {[...code].map((caractere, i) => (
        <Volet key={`${i}-${caractere}`} n={i}>
          {caractere}
        </Volet>
      ))}
    </div>
  );
}
