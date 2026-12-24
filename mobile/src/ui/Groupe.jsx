// Rôle : liste groupée (leçon L7 de l'audit MOB-15) : un seul bloc, une ligne par élément, un filet entre deux ; la carte reste à l'objet en vedette.
import { Children, Fragment } from 'react';
import { View } from 'react-native';

/** Filet entre deux lignes, en retrait du côté du début */
export function Filet() {
  return <View className="ms-4 h-px bg-filet" />;
}

/** `children` : les lignes, sans fond ni arrondi à elles ; `classe` : la place du bloc dans l'écran */
export default function Groupe({ children, classe = 'mx-4' }) {
  const lignes = Children.toArray(children);
  if (!lignes.length) return null;
  return (
    <View className={`overflow-hidden rounded-petit bg-cellule ${classe}`}>
      {lignes.map((ligne, i) => (
        <Fragment key={ligne.key}>
          {i > 0 ? <Filet /> : null}
          {ligne}
        </Fragment>
      ))}
    </View>
  );
}
