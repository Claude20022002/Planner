// Rôle : QR code d'un lien d'accès (MOB-23, lot 1), en matrice de modules, sans bibliothèque nouvelle. Version 1 à 6, correction M, mode octet.

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
})();

const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

const generateur = (n) => {
  let poly = [1];
  for (let i = 0; i < n; i += 1) {
    const suivant = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j += 1) {
      suivant[j] ^= poly[j];
      suivant[j + 1] ^= mul(poly[j], EXP[i]);
    }
    poly = suivant;
  }
  return poly;
};

const reste = (donnees, n) => {
  const gen = generateur(n);
  const restePoly = [...donnees, ...new Array(n).fill(0)];
  for (let i = 0; i < donnees.length; i += 1) {
    const coef = restePoly[i];
    if (!coef) continue;
    for (let j = 0; j < gen.length; j += 1) restePoly[i + j] ^= mul(gen[j], coef);
  }
  return restePoly.slice(donnees.length);
};

// Capacité données / octets ECC, correction M, versions 1 à 6 (un seul bloc jusqu'à 5 ; version 6 : 2 blocs)
const VERSIONS = [
  null,
  { taille: 21, data: 16, ecc: 10, blocs: 1 },
  { taille: 25, data: 28, ecc: 16, blocs: 1 },
  { taille: 29, data: 44, ecc: 26, blocs: 1 },
  { taille: 33, data: 64, ecc: 18, blocs: 2 },
  { taille: 37, data: 86, ecc: 24, blocs: 2 },
  { taille: 41, data: 108, ecc: 16, blocs: 4 },
];

const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];

const bitsDe = (octets, version) => {
  const bits = [];
  const pousser = (valeur, n) => {
    for (let i = n - 1; i >= 0; i -= 1) bits.push((valeur >> i) & 1);
  };
  pousser(0b0100, 4);
  pousser(octets.length, version < 10 ? 8 : 16);
  for (const o of octets) pousser(o, 8);
  const capacite = VERSIONS[version].data * 8;
  for (let i = 0; i < 4 && bits.length < capacite; i += 1) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const mots = [];
  for (let i = 0; i < bits.length; i += 8) mots.push(bits.slice(i, i + 8).reduce((n, b) => (n << 1) | b, 0));
  const pad = [0xec, 0x11];
  let p = 0;
  while (mots.length < VERSIONS[version].data) {
    mots.push(pad[p % 2]);
    p += 1;
  }
  return mots;
};

const octetsDe = (texte) => Array.from(new TextEncoder().encode(texte));

const choisirVersion = (n) => {
  for (let v = 1; v <= 6; v += 1) {
    const entete = 4 + 8;
    if (entete + n * 8 + 4 <= VERSIONS[v].data * 8) return v;
  }
  return 6;
};

const poser = (grille, reserve, x, y, valeur) => {
  if (x < 0 || y < 0 || y >= grille.length || x >= grille.length) return;
  grille[y][x] = valeur;
  reserve[y][x] = true;
};

const reperes = (grille, reserve, taille) => {
  const finder = (x, y) => {
    for (let dy = -1; dy <= 7; dy += 1) {
      for (let dx = -1; dx <= 7; dx += 1) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= taille || yy >= taille) continue;
        const bord = dx === -1 || dy === -1 || dx === 7 || dy === 7;
        const noir = !bord && (dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
        poser(grille, reserve, xx, yy, noir && !bord);
      }
    }
  };
  finder(0, 0);
  finder(taille - 7, 0);
  finder(0, taille - 7);
  for (let i = 8; i < taille - 8; i += 1) {
    poser(grille, reserve, i, 6, i % 2 === 0);
    poser(grille, reserve, 6, i, i % 2 === 0);
  }
};

const alignements = (grille, reserve, version) => {
  const centres = ALIGN[version];
  const taille = grille.length;
  for (const y of centres) {
    for (const x of centres) {
      if ((x < 9 && y < 9) || (x > taille - 10 && y < 9) || (x < 9 && y > taille - 10)) continue;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const noir = Math.max(Math.abs(dx), Math.abs(dy)) !== 1;
          poser(grille, reserve, x + dx, y + dy, noir);
        }
      }
    }
  }
};

const reserverFormat = (reserve, taille) => {
  for (let i = 0; i < 9; i += 1) {
    reserve[8][i] = true;
    reserve[i][8] = true;
  }
  for (let i = 0; i < 8; i += 1) {
    reserve[8][taille - 1 - i] = true;
    reserve[taille - 1 - i][8] = true;
  }
  reserve[taille - 8][8] = true;
};

const masque = (x, y, n) => {
  switch (n) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
};

const FORMAT_M = [0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0];

const poserFormat = (grille, taille, n) => {
  const bits = FORMAT_M[n];
  const bit = (i) => ((bits >> i) & 1) === 1;
  for (let i = 0; i <= 5; i += 1) grille[8][i] = bit(i);
  grille[8][7] = bit(6);
  grille[8][8] = bit(7);
  grille[7][8] = bit(8);
  for (let i = 9; i <= 14; i += 1) grille[14 - i][8] = bit(i);
  for (let i = 0; i <= 7; i += 1) grille[taille - 1 - i][8] = bit(i);
  for (let i = 8; i <= 14; i += 1) grille[8][taille - 15 + i] = bit(i);
};

const placerDonnees = (grille, reserve, bits) => {
  const taille = grille.length;
  let i = 0;
  let haut = true;
  for (let x = taille - 1; x > 0; x -= 2) {
    if (x === 6) x -= 1;
    for (let k = 0; k < taille; k += 1) {
      const y = haut ? taille - 1 - k : k;
      for (const dx of [0, -1]) {
        const xx = x + dx;
        if (reserve[y][xx]) continue;
        grille[y][xx] = bits[i] === 1;
        i += 1;
      }
    }
    haut = !haut;
  }
};

const penalite = (grille) => {
  const n = grille.length;
  let p = 0;
  for (let y = 0; y < n; y += 1) {
    let run = 1;
    for (let x = 1; x < n; x += 1) {
      if (grille[y][x] === grille[y][x - 1]) run += 1;
      else {
        if (run >= 5) p += run - 2;
        run = 1;
      }
    }
    if (run >= 5) p += run - 2;
  }
  return p;
};

const motsCorriges = (data, version) => {
  const { ecc, blocs, data: total } = { ...VERSIONS[version], data: VERSIONS[version].data };
  const tailleBloc = Math.floor(total / blocs);
  const extra = total % blocs;
  const blocsData = [];
  let i = 0;
  for (let b = 0; b < blocs; b += 1) {
    const n = tailleBloc + (b >= blocs - extra ? 1 : 0);
    blocsData.push(data.slice(i, i + n));
    i += n;
  }
  // versions 1-3 : un bloc ; 4-5 : deux blocs égaux de data/2
  const vrais = [];
  if (blocs === 1) vrais.push(data);
  else {
    const n = Math.floor(data.length / blocs);
    for (let b = 0; b < blocs; b += 1) vrais.push(data.slice(b * n, b === blocs - 1 ? data.length : (b + 1) * n));
  }
  const eccs = vrais.map((bloc) => reste(bloc, ecc));
  const sortie = [];
  const max = Math.max(...vrais.map((b) => b.length));
  for (let k = 0; k < max; k += 1) for (const bloc of vrais) if (k < bloc.length) sortie.push(bloc[k]);
  for (let k = 0; k < ecc; k += 1) for (const bloc of eccs) sortie.push(bloc[k]);
  return sortie;
};

/** Matrice carrée de booléens : vrai = module noir. */
export const matriceQr = (texte) => {
  const octets = octetsDe(String(texte ?? ''));
  const version = choisirVersion(octets.length);
  const data = bitsDe(octets, version);
  const mots = motsCorriges(data, version);
  const bits = [];
  for (const mot of mots) for (let i = 7; i >= 0; i -= 1) bits.push((mot >> i) & 1);
  const taille = VERSIONS[version].taille;
  let meilleur = null;
  let score = Infinity;
  for (let m = 0; m < 8; m += 1) {
    const grille = Array.from({ length: taille }, () => Array(taille).fill(false));
    const reserve = Array.from({ length: taille }, () => Array(taille).fill(false));
    reperes(grille, reserve, taille);
    alignements(grille, reserve, version);
    reserverFormat(reserve, taille);
    poser(grille, reserve, 8, taille - 8, true);
    placerDonnees(grille, reserve, bits);
    for (let y = 0; y < taille; y += 1) {
      for (let x = 0; x < taille; x += 1) {
        if (!reserve[y][x] && masque(x, y, m)) grille[y][x] = !grille[y][x];
      }
    }
    poserFormat(grille, taille, m);
    const p = penalite(grille);
    if (p < score) {
      score = p;
      meilleur = grille;
    }
  }
  return meilleur;
};
