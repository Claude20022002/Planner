// Rôle : retrouver le jour des changements de séance à partir des notifications actuelles ; rend aussi la date, le cours et le message pour la carte du bandeau (lot 13p).
import { maintenantEcole } from '../../../shared/dates.js';
import { toLocalISODate } from '../../../shared/session.js';
import { ecranDeLien } from './liens';

const TYPES = new Map([
  ['Séance annulée', 'annulation'],
  ['Séance reportée', 'report'],
  ['Changement de salle', 'salle'],
  ['Séance modifiée', 'modification'],
]);
const LIEN_PLANNING = /^\/emploi-du-temps(?:\/(?:etudiant|enseignant))?(?:\?date=(\d{4}-\d{2}-\d{2}))?$/;
const JOUR_ISO_DU_MESSAGE = /(?:\bdu | a changé : )(\d{4}-\d{2}-\d{2})\b/;
const JOUR_D_ORIGINE_DU_REPORT = /^« .* » du (.+?) est reportée\b/u;
const FORMAT_REPORT = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Date civile du serveur dans le texte d’un report, sans conversion dans le fuseau du téléphone. */
const dateDeReport = (date) => FORMAT_REPORT.format(new Date(date + 'T12:00:00Z'));

/** maintenant porte l’heure de l’école, comme useAccueil. L’ordre du serveur est conservé. */
export function changementsProches(alertes, maintenant = maintenantEcole()) {
  if (!Array.isArray(alertes)) return [];
  const lendemain = new Date(maintenant);
  lendemain.setDate(lendemain.getDate() + 1);
  const aujourdhui = toLocalISODate(maintenant);
  const demain = toLocalISODate(lendemain);
  const datesDeReport = new Map([[dateDeReport(aujourdhui), aujourdhui], [dateDeReport(demain), demain]]);

  return alertes.flatMap((alerte) => {
    const lien = LIEN_PLANNING.exec(alerte?.lien);
    if (!lien || typeof alerte.titre !== 'string') return [];
    // Les avis de démonstration ajoutent le nom du cours après le titre habituel.
    const [titre, ...cours] = alerte.titre.split(' : ');
    const type = TYPES.get(titre);
    if (!type) return [];

    const dateLiee = lien[1];
    const message = alerte.message ?? '';
    const origine = type === 'report' ? JOUR_D_ORIGINE_DU_REPORT.exec(message)?.[1] : undefined;
    const dateOrigine = datesDeReport.get(origine);
    // Un report peut toucher l’ancien créneau et le nouveau, même si le lien n’indique que le nouveau.
    const dateCible = dateLiee ?? (type === 'report' ? dateOrigine : JOUR_ISO_DU_MESSAGE.exec(message)?.[1]);
    const dates = [dateCible, dateOrigine];
    const jour = dates.includes(aujourdhui) ? 'aujourdhui' : dates.includes(demain) ? 'demain' : null;
    if (!jour) return [];

    return [{
      id: alerte.id_notification,
      type,
      jour,
      // Le jour que dit le titre (aujourd'hui ou demain), pour la tuile de date
      date: jour === 'aujourdhui' ? aujourdhui : demain,
      cours: cours.join(' : '),
      message,
      detail: [cours.join(' : '), message].filter(Boolean).join('. '),
      ecran: ecranDeLien('/emploi-du-temps?date=' + dateCible),
    }];
  });
}
