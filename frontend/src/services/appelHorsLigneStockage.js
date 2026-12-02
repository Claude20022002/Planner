/** Persistance transactionnelle des brouillons chiffrés, commune aux onglets de Planner. */
export const MARQUEUR_APPELS = 'planner.appels-hors-ligne';
const MAGASIN = 'appels';
let ouverture;

export const stockageAppelsUtilise = () => {
  try { return Boolean(localStorage.getItem(MARQUEUR_APPELS)); } catch { return false; }
};

function ouvrir() {
  ouverture ??= new Promise((resolve, reject) => {
    const requete = indexedDB.open(MARQUEUR_APPELS, 1);
    requete.onupgradeneeded = () => requete.result.createObjectStore(MAGASIN, { keyPath: 'cleLocale' });
    requete.onsuccess = () => {
      const base = requete.result;
      base.onversionchange = () => { base.close(); ouverture = undefined; };
      resolve(base);
    };
    requete.onerror = () => reject(requete.error);
  }).catch((erreur) => { ouverture = undefined; throw erreur; });
  return ouverture;
}

async function transactionLocale(mode, travail) {
  const base = await ouvrir();
  return new Promise((resolve, reject) => {
    const transaction = base.transaction(MAGASIN, mode, mode === 'readwrite' ? { durability: 'strict' } : undefined);
    let resultat;
    transaction.oncomplete = () => resolve(resultat);
    transaction.onabort = () => reject(transaction.error ?? new Error('Stockage interrompu'));
    travail(transaction.objectStore(MAGASIN), (valeur) => { resultat = valeur; });
  });
}

export const lireAppelsLocaux = () => transactionLocale('readonly', (magasin, resultat) => {
  const lecture = magasin.getAll();
  lecture.onsuccess = () => resultat(lecture.result.filter((ligne) => ligne.compte));
});

export const appareilLocal = () => transactionLocale('readwrite', (magasin, resultat) => {
  const lecture = magasin.get('appareil');
  lecture.onsuccess = () => {
    const appareil = lecture.result?.appareil ?? crypto.randomUUID();
    if (!lecture.result) magasin.add({ cleLocale: 'appareil', appareil });
    resultat(appareil);
  };
});

/** Vérifie la version dans la même transaction que la modification ou la suppression. */
export const ecrireAppelLocal = (cleLocale, version, suivant) => transactionLocale('readwrite', (magasin, resultat) => {
  const lecture = magasin.get(cleLocale);
  lecture.onsuccess = () => {
    if (lecture.result?.version !== version) return resultat(false);
    if (suivant) magasin.put(suivant);
    else magasin.delete(cleLocale);
    resultat(true);
  };
});

export const purgerCompteLocal = (compte) => transactionLocale('readwrite', (magasin) => {
  const curseur = magasin.openCursor();
  curseur.onsuccess = () => {
    const ligne = curseur.result;
    if (!ligne) return;
    if (ligne.value.compte === compte) ligne.delete();
    ligne.continue();
  };
});
