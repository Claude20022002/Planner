// Rôle : ancienne adresse des Formulaires (MOB-25, lot A, avenant du 26 déc.) : un sondage se crée dans une classe, elle mène donc à Mes classes.
import { Redirect } from 'expo-router';

export default function Formulaires() {
  return <Redirect href="/classes" />;
}
