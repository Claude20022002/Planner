// Rôle : identité et clé du coffre hors ligne (MOB-08), gardées par le trousseau de l'appareil et
// jamais recopiées dans une sauvegarde (`WHEN_UNLOCKED_THIS_DEVICE_ONLY` : lisible seulement quand le
// téléphone est déverrouillé, et seulement sur cet appareil).
import * as SecureStore from 'expo-secure-store';
import { hexa, octets, uuidV4 } from './identifiants';

/**
 * L'appareil de confiance est un UUID v4 propre à l'installation hors ligne : le serveur refuse un
 * autre format (`backend/services/presences/repereHorsLigne.js`, `UUID`) et s'en sert pour lier le
 * repère signé à cette installation. Il est distinct de l'identifiant de scan, qui n'est pas un UUID.
 */

const OPTIONS = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
export const CLE_APPAREIL = 'iplanner.appareil.hors-ligne';
export const CLE_COFFRE = 'iplanner.coffre.hors-ligne';

const lireOuCreer = async (cle, tirer) => {
  const existant = await SecureStore.getItemAsync(cle, OPTIONS);
  if (existant) return existant;
  const nouveau = tirer();
  await SecureStore.setItemAsync(cle, nouveau, OPTIONS);
  return nouveau;
};

/** Identifiant stable de cette installation pour l'appel hors ligne (UUID v4). */
export const appareilHorsLigne = () => lireOuCreer(CLE_APPAREIL, uuidV4);

/** Clé du coffre SQLCipher : 32 octets tirés au hasard, en hexadécimal, propres à cet appareil. */
export const cleDuCoffre = () => lireOuCreer(CLE_COFFRE, () => hexa(octets(32)));
