// Rôle : onglet Reports de Mon service (MOB-23, lot 2, Q1) : les demandes de report de l'enseignant, lues seules, plus récentes d'abord ; la demande se fait depuis la séance (MOB-16, lot 1b). « Déclarer une absence » est en tête : elle touche les séances, pas les disponibilités habituelles (chef, 27 déc.).
import { Text, View } from 'react-native';
import { jour } from '../../quand';
import Appui from '../../ui/Appui';
import EtatLecture from '../../ui/EtatLecture';

const ANNEE = { day: 'numeric', month: 'short', year: 'numeric' };
const dateOrigine = (d) => d?.date_seance_origine || d?.affectation?.date_seance || '';

export default function PartieReports({ demandes, tx, langue, onAbsence }) {
  const liste = Array.isArray(demandes) ? demandes : [];
  return (
    <View className="gap-3 pb-4">
      <Appui onPress={onAbsence} accessibilityRole="button" accessibilityLabel={tx.declarerAbsence} exterieur="mx-4" className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
        <Text className="font-gras text-base text-sur-accent">{tx.declarerAbsence}</Text>
      </Appui>
      {liste.length === 0 ? <EtatLecture etat="vide" phrase={tx.videReports} /> : null}
      <View>
        {liste.map((d) => {
          const titre = [d?.affectation?.cours?.nom_cours, d?.affectation?.groupe?.nom_groupe].filter(Boolean).join(', ');
          const etat = tx.etatsReport[d?.statut_demande] ?? d?.statut_demande ?? '';
          return (
            <View key={d.id_demande ?? d.id} className="gap-1 border-b border-filet px-4 py-3">
              <View className="flex-row flex-wrap items-center gap-2">
                <Text className="flex-1 font-demi text-base text-lettre">{titre}</Text>
                <Text className="font-demi text-sm text-lettre">{etat}</Text>
              </View>
              {dateOrigine(d) ? <Text className="font-texte text-sm text-lettre-attenuee">{tx.seanceDu(jour(String(dateOrigine(d)).slice(0, 10), langue, ANNEE))}</Text> : null}
              {d?.nouvelle_date ? <Text className="font-texte text-sm text-lettre-attenuee">{tx.versLe(jour(d.nouvelle_date, langue, ANNEE))}</Text> : null}
              {d?.statut_demande === 'refuse' && d?.motif_decision ? <Text className="font-texte text-sm text-lettre">{tx.raisonRefus(d.motif_decision)}</Text> : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}
