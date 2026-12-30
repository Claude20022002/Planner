import AsyncStorage from '@react-native-async-storage/async-storage';
import { lireTitulaire } from './titulaire';

/**
 * Dernier tableau et dernières semaines consultés, pour l'étudiant dans le tram sans réseau :
 * affichés avec « mis à jour à HH:MM ». Effacés à la déconnexion (téléphone prêté ou partagé).
 * Chaque copie porte le compte qui l'a écrite : sans compte connecté, rien ne s'écrit, et la copie
 * d'un autre ne se lit pas. Une copie d'avant cette règle n'a pas de compte : elle reste lisible.
 */
export const PREFIXE = 'planner.cache.';

/** Au démarrage (titulaire pas encore connu), la copie dit elle-même à qui elle est : elle se lit. */
const lisible = (copie) => copie?.compte === undefined || lireTitulaire() === undefined || copie.compte === lireTitulaire();

export const lireCache = async (cle) => {
  try {
    const brut = await AsyncStorage.getItem(PREFIXE + cle);
    const copie = brut ? JSON.parse(brut) : null;
    return lisible(copie) ? copie : null;
  } catch {
    return null;
  }
};

export const ecrireCache = async (cle, donnees, maintenant = new Date()) => {
  const compte = lireTitulaire();
  if (compte === null) return;
  try {
    // Au démarrage, `compte` est absent du texte écrit (JSON ignore `undefined`)
    await AsyncStorage.setItem(PREFIXE + cle, JSON.stringify({ donnees, le: maintenant.toISOString(), compte }));
  } catch {
    // Stockage plein ou indisponible : l'écran fonctionne sans cache
  }
};

export const oublierCache = async (cle) => {
  try {
    await AsyncStorage.removeItem(PREFIXE + cle);
  } catch {
    // rien à faire
  }
};

export const viderCache = async () => {
  try {
    const cles = (await AsyncStorage.getAllKeys()).filter((c) => c.startsWith(PREFIXE));
    if (cles.length) await AsyncStorage.multiRemove(cles);
  } catch {
    // rien à faire
  }
};
