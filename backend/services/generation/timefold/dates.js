// Rôle : calcul de dates de la semaine type, sans accès à la base (volume.js, vacataires.js).

export const ajouterJours = (iso, n) => {
    const d = new Date(`${iso}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
};
