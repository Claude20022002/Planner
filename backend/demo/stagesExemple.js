// Rôle : offres de stage et retours d'expérience de démonstration, sur des entreprises fictives seulement (aucune donnée réelle dans le dépôt).

export const EXEMPLE = {
    offres: [
        { titre: "Stage développeur mobile React Native", entreprise: "Atelier Nuage", ville: "Casablanca", description: "Vous rejoignez l'équipe mobile pour livrer une application de réservation : écrans, tests, publication sur les magasins. Encadrement par un développeur senior, revue de code chaque jour.", niveau: "4e année", gratification: 3000, devise: "MAD" },
        { titre: "Stage analyste cybersécurité", entreprise: "Rempart Conseil", ville: "Rabat", description: "Audit de configuration, tests d'intrusion encadrés et rédaction de rapports pour des clients du secteur bancaire. Vous préparez une certification pendant le stage.", niveau: "4e année", gratification: 3500, devise: "MAD" },
        { titre: "Stage data analyst", entreprise: "Courbe & Cie", ville: "Casablanca", description: "Tableaux de bord pour l'équipe commerciale, nettoyage de données et premiers modèles de prévision. Python, SQL et un outil de visualisation.", niveau: "3e ou 4e année" },
        { titre: "Stage ingénieur DevOps", entreprise: "Pont Logiciel", ville: "Tanger", description: "Chaînes d'intégration continue, conteneurs et supervision pour une plateforme de paiement. Vous automatisez un déploiement de bout en bout.", niveau: "4e année", gratification: 4000, devise: "MAD" },
    ],
    avis: [
        { entreprise: "Atelier Nuage", ville: "Casablanca", poste: "Développeuse mobile", note: 5, remunere: true, annee: 2026, description: "Une vraie équipe produit : j'ai publié deux écrans dès le premier mois. Revue de code exigeante mais bienveillante, et un tuteur disponible." },
        { entreprise: "Atelier Nuage", ville: "Casablanca", poste: "Testeur mobile", note: 4, remunere: true, annee: 2025, description: "Beaucoup de tests automatisés au début, puis des fonctionnalités. Les journées sont chargées avant chaque version." },
        { entreprise: "Rempart Conseil", ville: "Rabat", poste: "Analyste sécurité", note: 4, remunere: true, annee: 2026, description: "On apprend vite en accompagnant les consultants chez les clients. Les rapports prennent du temps : prévoir de bien écrire." },
        { entreprise: "Courbe & Cie", ville: "Casablanca", poste: "Data analyst", note: 3, remunere: false, annee: 2025, description: "Sujet intéressant et données réelles, mais peu d'encadrement les premières semaines. À demander dès l'entretien." },
    ],
};
