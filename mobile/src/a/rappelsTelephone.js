import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { chargerSeances } from '../api/donnees';
import { Notifications } from '../notifications';
import { HORIZON_JOURS, PREFIXE, RAPPELS_MAX, contenuRappel, rappelsAProgrammer, reglageValide } from './rappels';
import { JOURS_AVANT, contenuRappelExamen, rappelsExamens } from './rappelsExamen';

/**
 * Rappels avant chaque cours (A27) et avant un examen (A30) sur le téléphone (plan
 * mob-version-a.md ; règles dans rappels.js et rappelsExamen.js) : le réglage est gardé sur le téléphone, rien n'est envoyé au serveur. Les rappels
 * sont des notifications locales, reprogrammées à l'ouverture, au retour au premier plan et à
 * chaque changement du réglage ; annulés à la déconnexion. Sans réseau, ceux déjà programmés
 * restent. Là où `expo-notifications` n'est pas chargé (Expo Go sur Android, notifications.js),
 * tout est sans effet et Réglages le dit.
 */

const CLE = 'a.rappel';
const CANAL = 'rappels';
const JOUR_MS = 24 * 60 * 60 * 1000;

export const rappelsDisponibles = Boolean(Notifications);

export const lireReglageRappel = async () => {
  try {
    return reglageValide(JSON.parse((await AsyncStorage.getItem(CLE)) ?? 'null'));
  } catch {
    return reglageValide(null);
  }
};

export const ecrireReglageRappel = (reglage) => AsyncStorage.setItem(CLE, JSON.stringify(reglageValide(reglage)));

/** Autorisation des notifications : demandée seulement quand l'étudiant allume le rappel */
export const autoriserRappels = async () => {
  if (!Notifications) return false;
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') ({ status } = await Notifications.requestPermissionsAsync());
  return status === 'granted';
};

/** Annule les rappels de A, et eux seuls */
export const annulerRappels = async () => {
  if (!Notifications) return;
  const prevus = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(prevus.filter((n) => n.identifier?.startsWith(PREFIXE)).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
};

const creerCanal = async (t) => {
  try {
    await Notifications.setNotificationChannelAsync(CANAL, { name: t('a.rappel.canal'), importance: Notifications.AndroidImportance.DEFAULT });
    return CANAL;
  } catch {
    return null;
  }
};

const actualiser = async (t, maintenant) => {
  if (!Notifications) return 0;
  const reglage = await lireReglageRappel();
  const allume = reglage.actif || reglage.examens;
  const { status } = allume ? await Notifications.getPermissionsAsync() : { status: null };
  if (!allume || status !== 'granted') {
    await annulerRappels();
    return 0;
  }
  // Trois jours de plus : un examen dans 10 jours a son rappel « dans 3 jours » dans les 7 jours
  const limite = new Date(maintenant.getTime() + HORIZON_JOURS * JOUR_MS);
  let lu;
  try {
    lu = await chargerSeances(maintenant, new Date(limite.getTime() + JOURS_AVANT * JOUR_MS));
  } catch {
    return null;
  }
  // Canal Android « Rappels de cours » ; refusé (Expo Go le refuse), le canal par défaut sert
  const canal = Platform.OS === 'android' ? await creerCanal(t) : null;
  const cours = reglage.actif ? rappelsAProgrammer(lu.seances ?? [], { delai: reglage.delai, maintenant }).map((r) => ({ ...r, contenu: contenuRappel(t, r, reglage.delai) })) : [];
  const examens = reglage.examens ? rappelsExamens(lu.examens ?? [], { maintenant, limite }).map((r) => ({ ...r, contenu: contenuRappelExamen(t, r) })) : [];
  const rappels = [...cours, ...examens].sort((a, b) => a.date - b.date).slice(0, RAPPELS_MAX);
  await annulerRappels();
  for (const r of rappels) {
    await Notifications.scheduleNotificationAsync({
      identifier: r.identifiant,
      content: r.contenu,
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date, ...(canal ? { channelId: canal } : {}) },
    });
  }
  return rappels.length;
};

// Une actualisation à la fois : l'ouverture et Réglages peuvent la demander ensemble
let file = Promise.resolve();

/** Reprogramme les rappels ; rend leur nombre, ou null sans réseau (rien n'a changé) */
export const actualiserRappels = (t, maintenant = new Date()) => {
  const suite = file.then(() => actualiser(t, maintenant));
  file = suite.catch(() => {});
  return suite;
};
