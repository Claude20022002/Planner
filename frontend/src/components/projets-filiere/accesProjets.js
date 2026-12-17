// Portées affichées par le site pour la création. Le serveur tranche chaque écriture.
const porteesPlanning = (user) => user?.droits?.includes('planning.ecrire')
  ? user.portees?.filter((portee) => portee.role === 'resp_planification') ?? []
  : [];

export const porteeDirecte = (user) => Boolean(user?.responsabilites?.length)
  || porteesPlanning(user).some(({ type }) => type === 'ecole' || type === 'filiere');

export const aPorteeCycle = (user) => porteesPlanning(user).some(({ type }) => type === 'cycle');

export const filieresDeCreation = (user, filieres) => {
  const portees = porteesPlanning(user);
  return filieres.filter((filiere) => user?.responsabilites?.includes(filiere.id_filiere) || portees.some((portee) =>
    portee.type === 'ecole'
    || (portee.type === 'filiere' && portee.id_filiere === filiere.id_filiere)
    || (portee.type === 'cycle' && portee.cycle === filiere.cycle)));
};
