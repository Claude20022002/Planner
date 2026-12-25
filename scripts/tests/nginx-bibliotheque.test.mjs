// Vérifie que les destinations des proxys du site ne bloquent pas le démarrage de Nginx.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const configuration = readFileSync(new URL('../../frontend/nginx.conf', import.meta.url), 'utf8');

test('les proxys du site utilisent des destinations résolues à la requête', () => {
  const destinations = [...configuration.matchAll(/^\s*proxy_pass\s+([^;]+);/gm)];
  assert.ok(destinations.length > 0);
  for (const [, destination] of destinations) {
    assert.match(destination, /^https?:\/\/\$\w+$/, destination);
  }
});

test('/biblio/ résout StudyLib via le DNS Docker et conserve son chemin public', () => {
  const bloc = configuration.match(/location \^~ \/biblio\/ \{([^}]+)\}/)?.[1];
  assert.ok(bloc, 'emplacement /biblio/');
  assert.match(bloc, /resolver\s+127\.0\.0\.11\b[^;]*;/);
  const variable = bloc.match(/set\s+(\$\w+)\s+studylib:8080;/)?.[1];
  assert.ok(variable, 'destination StudyLib');
  const directives = bloc.trim().split(/\r?\n/).map((ligne) => ligne.trim().replace(/\s+/g, ' '));
  assert.ok(directives.includes(`proxy_pass http://${variable};`));
  assert.ok(directives.includes('rewrite ^/biblio/(.*)$ /$1 break;'));
  assert.ok(directives.includes('proxy_set_header X-Forwarded-Prefix /biblio;'));
  assert.ok(directives.includes('proxy_redirect http://studylib:8080/ /biblio/;'));
});
