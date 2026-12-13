// Vérifie l'aiguillage et les directives des deux configurations Nginx, sans démarrer les proxys.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const configurations = [
  {
    fichier: 'deploy/vps/nginx-hestim.conf',
    emplacement: '/',
    variable: '$depot_support_hestim',
    cle: '$request_method:$host:$uri',
    destination: 'proxy_pass http://172.17.0.1:8090;',
    delaiCourant: ['proxy_read_timeout 120s;'],
  },
  {
    fichier: 'frontend/nginx.conf',
    emplacement: '/api/',
    variable: '$depot_support',
    cle: '$request_method:$uri',
    destination: 'proxy_pass http://$backend_planner;',
    delaiCourant: [],
  },
];

function directives(emplacement) {
  return emplacement.trim().split('\n')
    .map(ligne => ligne.trim())
    .filter(ligne => ligne.endsWith(';') && !ligne.startsWith('#'))
    .map(ligne => ligne.replace(/\s+/g, ' '));
}

for (const { fichier, emplacement, variable, cle, destination, delaiCourant } of configurations) {
  const texte = readFileSync(new URL(`../../${fichier}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const surVps = cle.includes('$host');
  const hotes = surVps ? texte.match(/^    server_name (.*);$/m)[1].split(/\s+/) : ['exemple.test'];
  const [hotePlanner, ...autresHotes] = hotes;

  test(`${fichier} · le map isole les deux POST de dépôt`, () => {
    const entete = `map "${cle}" ${variable} {\n`;
    assert.ok(texte.includes(entete), 'map au niveau HTTP sur la méthode et l’URI normalisée');
    const map = texte.split(entete)[1].split('\n}')[0];
    assert.match(map, /^\s*default\s+0;\s+"~(.*)"\s+1;$/);
    const expression = new RegExp(map.match(/"~(.*)"/)[1]);

    const depotClasse = '/api/classes/12/34/fichiers';
    const depotSection = '/api/sections-cours/56/fichiers';
    const cas = [
      ['POST', depotClasse, hotePlanner, true],
      ['POST', depotSection, hotePlanner, true],
      ['POST', `${depotClasse}/`, hotePlanner, true],
      ['POST', `${depotSection}/?exemple=1`, hotePlanner, true],
      ['POST', `${depotClasse}?exemple=1`, hotePlanner, true],
      ['GET', depotClasse, hotePlanner, false],
      ['OPTIONS', depotSection, hotePlanner, false],
      ['POST', '/api/supports-cours/56/ouvrir', hotePlanner, false],
      ['POST', `${depotClasse}/suite`, hotePlanner, false],
      ['POST', `${depotSection}-suite`, hotePlanner, false],
      ['POST', '/api/classes/12/fichiers', hotePlanner, false],
      ['POST', '/api/sections-cours/fichiers', hotePlanner, false],
    ];
    if (surVps) {
      assert.ok(autresHotes.length > 0, 'les autres hôtes du bloc VPS doivent aussi être testés');
      for (const hote of [...autresHotes, 'autre.exemple.test']) {
        cas.push(['POST', depotClasse, hote, false], ['POST', depotSection, hote, false]);
      }
    }
    for (const [methode, cible, hote, attendu] of cas) {
      const uri = new URL(cible, 'http://exemple.test').pathname;
      const valeur = cle.replace('$request_method', methode).replace('$host', hote).replace('$uri', uri);
      assert.equal(expression.test(valeur), attendu, `${methode} ${hote}${cible}`);
    }
  });

  test(`${fichier} · la redirection interne conserve la cible, les en-têtes et le plafond`, () => {
    const entree = `    location ${emplacement} {\n`;
    const nomme = '    location @depot_support {\n';
    assert.ok(texte.includes(entree));
    assert.ok(texte.includes(nomme));
    const courant = texte.split(entree)[1].split('\n    }')[0];
    const depot = texte.split(nomme)[1].split('\n    }')[0];
    assert.ok(courant.includes(`        error_page 418 = @depot_support;\n        if (${variable}) {\n            return 418;\n        }`));

    const aConserver = directives(courant)
      .filter(ligne => /^(proxy_pass|proxy_set_header|proxy_http_version|proxy_cache_bypass|resolver|set) /.test(ligne));
    assert.ok(aConserver.includes(destination));
    assert.ok(aConserver.includes('proxy_http_version 1.1;'));
    assert.deepEqual(directives(depot), [
      ...aConserver,
      'client_max_body_size 25m;',
      'proxy_request_buffering off;',
      'proxy_intercept_errors off;',
      'client_body_timeout 720s;',
      'proxy_send_timeout 720s;',
      'proxy_read_timeout 720s;',
    ]);
    assert.deepEqual(directives(courant).filter(ligne => /^(client_body_timeout|proxy_\w+_timeout) /.test(ligne)), delaiCourant);
    assert.doesNotMatch(courant, /proxy_request_buffering\s+off/);
    assert.equal(texte.match(/\b720s;/g)?.length, 3, 'les délais de 720 s se limitent au dépôt');
  });
}
