/**
 * Un seul niveau d’épingle (Q15) : épinglée, ou non.
 */
export function libelleEpingles(n) {
  if (n === 1) return '1 séance épinglée';
  return `${n} séances épinglées`;
}

export function compterEpingles(seances) {
  return seances.filter((s) => s.epinglee).length;
}

/** Bascule l’unique niveau. Retourne false si la séance est inconnue. */
export function basculerEpingle(seances, id) {
  const s = seances.find((x) => x.id === id);
  if (!s) return false;
  s.epinglee = !s.epinglee;
  return true;
}
