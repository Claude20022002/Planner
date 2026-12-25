// Rôle : une adresse de courriel sûre pour un mailto (MOB-22) : les pièges de B3 restent refusés.
import { courrielSur } from '../src/ui/courriel';
import { lienCourriel } from '../src/cours/ficheCours';

test('une adresse simple passe, coupée des espaces', () => {
  expect(courrielSur('ada@example.test')).toBe('ada@example.test');
  expect(courrielSur('  ada@example.test  ')).toBe('ada@example.test');
  expect(lienCourriel('  ada@example.test  ')).toBe('mailto:ada@example.test');
});

test('les caractères qui ajoutent un destinataire ou un champ sont refusés', () => {
  for (const valeur of [
    'ada@example.test?cc=autre&body=piege',
    'a@b.fr?cc=x@y.fr&body=bonjour',
    'ada@example.test#x',
    'ada@example.test%0a',
    'ada@example.test,autre@x.fr',
    'ada@example.test;autre',
    'ada@example.test<script>',
    'ada@example.test"x',
    "ada@example.test'x",
    'ada@example.test\\x',
    'ada@example.test/x',
    'ada example@test.fr',
    'pas-un-mail',
    '',
    null,
    42,
  ]) {
    expect(courrielSur(valeur)).toBeNull();
    expect(lienCourriel(valeur)).toBeNull();
  }
});

test('une adresse de plus de 254 signes est refusée', () => {
  const trop = `${'a'.repeat(64)}@${'b'.repeat(187)}.fr`;
  expect(trop.length).toBeGreaterThan(254);
  expect(courrielSur(trop)).toBeNull();
});
