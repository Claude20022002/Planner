// Rôle : demi-journées d'un stage rangées par semaine, la plus récente en tête (G9-8) ; sans écran, donc testé seul.
import { lundiDe } from '../etudes/semainesAbsences';

const RANG_DEMI = { matin: 0, apres_midi: 1 };

/** [{ lundi: 'AAAA-MM-JJ', presences }] ; dans une semaine, du lundi au vendredi, le matin avant l'après-midi */
export const semainesDePresence = (presences) => {
  const semaines = new Map();
  for (const p of presences ?? []) {
    const lundi = lundiDe(p?.date);
    if (!lundi) continue;
    semaines.set(lundi, [...(semaines.get(lundi) ?? []), p]);
  }
  return [...semaines.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([lundi, lignes]) => ({
      lundi,
      presences: lignes.sort((a, b) => String(a.date).localeCompare(String(b.date)) || (RANG_DEMI[a.demi_journee] ?? 2) - (RANG_DEMI[b.demi_journee] ?? 2)),
    }));
};

/** État d'un jalon : fait, en retard, prévu, ou sans date */
export const etatJalon = (jalon) => (jalon.fait_le ? 'fait' : jalon.en_retard ? 'enRetard' : jalon.prevu_le ? 'prevu' : 'sansDate');
