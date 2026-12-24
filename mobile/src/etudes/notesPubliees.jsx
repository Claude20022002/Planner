// Rôle : une épreuve publiée, la liste par date, et le détail Module → Matière → Épreuves, en crédits ou en coefficients (MOB-21 B1). Aucun rang, aucun recalcul.
import { Text, View } from 'react-native';
import Appui from '../ui/Appui';
import Groupe from '../ui/Groupe';
import PastilleStatut from '../ui/PastilleStatut';
import { LigneModule } from './TeteSemestre';
import {
  coefficientPublication, creditsPublication, dateCivile, decisionPublication, moyennePublication, moyenneSurEchelle,
  noteSurBareme,
} from './phrasesResultat';
import { formaterNombreEvaluation, groupesParDate } from './resultatsApi';
import { remplir } from './textes';

const ligneMoyenne = (valeur, echelle, tx, langue) => {
  const moyenne = moyenneSurEchelle(valeur, echelle, tx, langue);
  return moyenne === tx.moyenneIndisponible ? moyenne : remplir(tx.moyenneLigne, { moyenne });
};

/** Une tentative : libellé, type, session, note sur le barème. `date` et `matiere` s'ajoutent selon la vue. */
export function LigneEpreuve({ ligne, tx, langue, date = true, matiere = false, onPress }) {
  const session = ligne.tentative === 2 ? tx.sessionRattrapage : tx.sessionNormale;
  const quand = date ? (ligne.date ? dateCivile(ligne.date, langue) : tx.dateIndisponible) : '';
  const note = ligne.etat === 'absent' ? tx.absent : noteSurBareme(ligne.note, ligne.bareme, tx, langue);
  const retenue = ligne.note_retenue != null
    ? remplir(tx.noteRetenue, { note: noteSurBareme(ligne.note_retenue, ligne.bareme, tx, langue) })
    : '';
  const contexte = matiere ? [ligne.libelle_unite, ligne.libelle_matiere].filter(Boolean).join(' · ') : '';
  const lecture = [ligne.libelle, contexte, ligne.type, session, quand, note, retenue].filter(Boolean).join(', ');
  const corps = (
    <View className="gap-1 px-4 py-3">
      {ligne.libelle ? <Text className="font-demi text-base text-lettre">{ligne.libelle}</Text> : null}
      {contexte ? <Text className="font-texte text-sm text-lettre-attenuee">{contexte}</Text> : null}
      <Text className="font-texte text-sm text-lettre">{[ligne.type, session, quand].filter(Boolean).join(' · ')}</Text>
      <Text className="font-texte text-base text-lettre">{note}</Text>
      {retenue ? <Text className="font-texte text-sm text-lettre">{retenue}</Text> : null}
    </View>
  );
  if (!onPress) return <View accessibilityLabel={lecture}>{corps}</View>;
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={lecture} className="min-h-12">
      {corps}
    </Appui>
  );
}

/** Vue par date : la plus récente d'abord, « Date indisponible » en dernier titre. */
export function ListeEpreuves({ epreuves, tx, langue, onOuvrir }) {
  return groupesParDate(epreuves).map((groupe) => (
    <View key={groupe.date ?? 'sans-date'} className="gap-2">
      <Text accessibilityRole="header" className="font-demi text-base text-lettre">
        {groupe.date ? dateCivile(groupe.date, langue) : tx.dateIndisponible}
      </Text>
      <Groupe classe="">
        {groupe.lignes.map((ligne) => (
          <LigneEpreuve
            key={`${ligne.id_contexte}/${ligne.id_epreuve}/${ligne.tentative}`}
            ligne={ligne}
            tx={tx}
            langue={langue}
            date={false}
            matiere
            onPress={onOuvrir ? () => onOuvrir(ligne.id_contexte) : undefined}
          />
        ))}
      </Groupe>
    </View>
  ));
}

/** Une ligne de texte, absente si vide : un coefficient manquant ne laisse pas de trou. */
const Ligne = ({ children }) => (children ? <Text className="font-texte text-base text-lettre">{children}</Text> : null);

function MatierePubliee({ matiere, tx, langue, echelle, coefficients }) {
  return (
    <View className="gap-1">
      <Text accessibilityRole="header" className="font-demi text-base text-lettre">{remplir(tx.matiereLibelle, { libelle: matiere.libelle })}</Text>
      <Text className="font-texte text-base text-lettre">{ligneMoyenne(matiere.moyenne, echelle, tx, langue)}</Text>
      {coefficients ? <Ligne>{coefficientPublication(matiere.coefficient, tx, langue)}</Ligne> : null}
      <PastilleStatut>{decisionPublication(matiere.etat, tx, tx.etatsLigne)}</PastilleStatut>
      <Text accessibilityRole="header" className="font-demi text-sm text-lettre">{tx.epreuves}</Text>
      {matiere.epreuves?.length ? matiere.epreuves.map((ligne) => (
        <LigneEpreuve key={`${ligne.id_epreuve}/${ligne.tentative}`} ligne={ligne} tx={tx} langue={langue} />
      )) : <Text className="font-texte text-base text-lettre">{tx.aucuneEpreuveMatiere}</Text>}
    </View>
  );
}

/**
 * Détail d'un semestre. Historique : liste plate et la mention, sans épreuve inventée.
 * En coefficients, le coefficient remplace les crédits du module et s'ajoute à chaque matière.
 */
export function DetailNotes({ publication, tx, langue }) {
  const coefficients = publication.mode_affichage_resultats === 'coefficients';
  if (publication.format !== 'unites') {
    return (
      <View className="gap-3">
        <Text className="font-texte text-base text-lettre">{tx.detailIndisponible}</Text>
        <Groupe classe="">
          {(publication.lignes_modules || []).map((ligne) => (
            <LigneModule
              key={ligne.id_module}
              libelle={ligne.libelle}
              note={moyennePublication(ligne.moyenne, tx, langue)}
              credits={coefficients
                ? coefficientPublication(ligne.coefficient, tx, langue)
                : creditsPublication(ligne.credits_acquis, tx, langue)}
              etat={decisionPublication(ligne.etat, tx, tx.etatsModule)}
            />
          ))}
        </Groupe>
      </View>
    );
  }
  return (
    <View className="gap-3">
      {(publication.unites || []).map((unite) => (
        <View key={unite.id_unite} className="gap-2 rounded-petit bg-cellule px-4 py-3">
          <Text accessibilityRole="header" className="font-demi text-base text-lettre">{remplir(tx.uniteLibelle, { libelle: unite.libelle })}</Text>
          <Text className="font-texte text-base text-lettre">{ligneMoyenne(unite.moyenne, publication.echelle, tx, langue)}</Text>
          <PastilleStatut>{decisionPublication(unite.etat, tx, tx.etatsLigne)}</PastilleStatut>
          <Ligne>{coefficients ? coefficientPublication(unite.coefficient, tx, langue) : remplir(tx.creditsSurTotal, {
            acquis: formaterNombreEvaluation(unite.credits_acquis, langue),
            total: formaterNombreEvaluation(unite.credits, langue),
          })}</Ligne>
          {(unite.matieres || []).map((matiere) => (
            <MatierePubliee
              key={matiere.id_module}
              matiere={matiere}
              tx={tx}
              langue={langue}
              echelle={publication.echelle}
              coefficients={coefficients}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
