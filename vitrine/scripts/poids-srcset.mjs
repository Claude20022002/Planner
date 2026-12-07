// EP-19 : dans un srcset, le cas le plus lourd est le candidat transféré (VIT-29b, étape 3).
// À poids égal, le premier candidat reste. L'image de repli d'un <picture> qui a un srcset
// n'est pas ajoutée : le navigateur charge le candidat choisi, pas les deux.

export function candidatsSrcset(srcset) {
  const urls = [];
  for (const part of srcset.split(',')) {
    const url = part.trim().split(/\s+/)[0];
    if (url) urls.push(url);
  }
  return urls;
}

export function candidatLePlusLourd(srcset, poidsDe = () => 0) {
  let choisi = null;
  let max = -1;
  for (const url of candidatsSrcset(srcset)) {
    const octets = poidsDe(url);
    if (octets > max) {
      max = octets;
      choisi = url;
    }
  }
  return choisi;
}

function choisirDansPicture(picture, poidsDe) {
  let choisi = null;
  let max = -1;
  for (const balise of picture.match(/<source\b[^>]*>/gi) || []) {
    const srcset = /\bsrcset=["']([^"']+)["']/i.exec(balise);
    const src = /\bsrc=["']([^"']+)["']/i.exec(balise);
    const liste = srcset ? candidatsSrcset(srcset[1]) : (src ? [src[1]] : []);
    for (const url of liste) {
      const octets = poidsDe(url);
      if (octets > max) {
        max = octets;
        choisi = url;
      }
    }
  }
  if (choisi) return choisi;
  const img = /<img\b[^>]*\bsrc=["']([^"']+)["']/i.exec(picture);
  return img ? img[1] : null;
}

/** Images de la page : srcset le plus lourd, img hors picture, source hors picture. */
export function urlsImages(html, poidsDe = () => 0) {
  const urls = [];
  const reste = html.replace(/<picture\b[^>]*>[\s\S]*?<\/picture>/gi, (picture) => {
    const choisi = choisirDansPicture(picture, poidsDe);
    if (choisi) urls.push(choisi);
    return '';
  });
  const motifs = [
    /<img\b[^>]*\bsrc=["']([^"']+)["']/gi,
    /<source\b[^>]*\bsrcset=["']([^"']+)["']/gi,
    /<source\b[^>]*\bsrc=["']([^"']+)["']/gi,
  ];
  for (const re of motifs) {
    let m;
    while ((m = re.exec(reste))) {
      const url = re.source.includes('srcset') ? candidatLePlusLourd(m[1], poidsDe) : m[1];
      if (url) urls.push(url);
    }
  }
  return urls;
}
