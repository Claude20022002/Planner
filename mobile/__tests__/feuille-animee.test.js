// Rôle : la feuille du bas ne passe pas par Animated.View, que NativeWind prive de son style fixe (barre d'onglets, 9 déc.).
import fs from 'fs';
import path from 'path';

test('la feuille et son fond utilisent un composant animé propre au fichier', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'verre', 'Feuille.jsx'), 'utf8');
  expect(source).not.toMatch(/<Animated\.View/);
  expect(source).toMatch(/Animated\.createAnimatedComponent\(View\)/);
});
