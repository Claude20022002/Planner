// Rôle : ancienne adresse de « Quiz et jeux » (MOB-23, lot 1) : elle ouvre Mes classes, où chaque classe a ses quiz (MOB-30). Les parties en cours gardent `/direct/quiz/[id]` et `/direct/jeu/[id]`.
import { Redirect } from 'expo-router';

export default function AncienneAdresse() {
  return <Redirect href="/classes" />;
}
