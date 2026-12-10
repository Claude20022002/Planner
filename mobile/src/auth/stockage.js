import * as SecureStore from 'expo-secure-store';

/**
 * Jetons de session dans le trousseau sécurisé de l'appareil (Android Keystore), jamais en
 * clair : accessibles seulement à l'application, et seulement une fois le téléphone déverrouillé.
 * Ils sont gardés avec l'origine de l'installation qui les a émis (MOB-07) : api/client.js ne
 * les envoie qu'à elle.
 */
const CLES = { acces: 'iplanner.jeton_acces', renouvellement: 'iplanner.jeton_renouvellement', origine: 'iplanner.jeton_origine', pushToken: 'iplanner.push' };
const OPTIONS = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

export const lireJetons = async () => {
  const [acces, renouvellement, origine] = await Promise.all([CLES.acces, CLES.renouvellement, CLES.origine].map((cle) => SecureStore.getItemAsync(cle, OPTIONS)));
  return acces && renouvellement ? { acces, renouvellement, origine: origine || null } : null;
};

export const enregistrerJetons = async ({ acces, renouvellement, origine }) => {
  await SecureStore.setItemAsync(CLES.origine, origine, OPTIONS);
  await SecureStore.setItemAsync(CLES.acces, acces, OPTIONS);
  await SecureStore.setItemAsync(CLES.renouvellement, renouvellement, OPTIONS);
};

export const effacerJetons = async () => {
  await Promise.all([CLES.acces, CLES.renouvellement, CLES.origine].map((cle) => SecureStore.deleteItemAsync(cle, OPTIONS)));
};

/**
 * Identifiant de cette installation de l'application, tiré au hasard la première fois et gardé à la
 * déconnexion : l'appel par QR n'accepte qu'un étudiant par téléphone et par séance. Ce n'est pas
 * un identifiant matériel ; il ne quitte jamais le trousseau ailleurs que vers Planner. Un autre est
 * tiré à chaque changement d'installation (MOB-07) : deux installations ne peuvent pas reconnaître
 * le même téléphone.
 */
const CLE_INSTALLATION = 'iplanner.installation';

const tirerIdentifiant = () => {
  const octets = new Uint8Array(24);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(octets);
  else for (let i = 0; i < octets.length; i += 1) octets[i] = Math.floor(Math.random() * 256);
  return Array.from(octets, (o) => o.toString(16).padStart(2, '0')).join('');
};

export const lireIdentifiantInstallation = async () => {
  const existant = await SecureStore.getItemAsync(CLE_INSTALLATION, OPTIONS);
  if (existant) return existant;
  const nouveau = tirerIdentifiant();
  await SecureStore.setItemAsync(CLE_INSTALLATION, nouveau, OPTIONS);
  return nouveau;
};

export const oublierIdentifiantInstallation = () => SecureStore.deleteItemAsync(CLE_INSTALLATION, OPTIONS);

export const lirePushToken =() => SecureStore.getItemAsync(CLES.pushToken, OPTIONS);
export const enregistrerPushToken = (token) => SecureStore.setItemAsync(CLES.pushToken, token, OPTIONS);
export const effacerPushToken = () => SecureStore.deleteItemAsync(CLES.pushToken, OPTIONS);
