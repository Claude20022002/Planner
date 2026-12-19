// VSC-15b : composition des équipes, droits de suivi, versions des rendus et attestation papier.
import { jest } from "@jest/globals";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Appartenir, EquipeProjetFiliere, MembreEquipeProjetFiliere, RenduProjetFiliere, RoleCompte } from "../../models/index.js";
import { purgerProjetsFiliere } from "../../services/vieScolaire/conservationProjetsFiliere.js";
import { aLHeureDeLEcole } from "./helpers/heureLocale.js";
import { jalonUrl, jourRelatif, preparerLivrablesProjet, projetUrl } from "./helpers/livrablesProjet.js";
import { anonymous, closeDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
let classe, sessions, ancienGroupe, creer;

beforeAll(async () => {
    ({ classe, sessions, ancienGroupe, creer } = await preparerLivrablesProjet());
});

beforeEach(resetRateLimiters);
afterAll(closeDatabase);

const lien = (session, p, condition = { "If-None-Match": "*" }, rang, url = "https://example.test/rendu") =>
    session.send("put", `${jalonUrl(p, rang)}/mon-rendu`, { lien: url }).set(condition);

test("composition exacte, exclusion concurrente, correction et rôles distincts", async () => {
    const p = await creer({ groupe: true });
    const url = projetUrl(p);
    const membres = [classe.etuTd1.id_user, classe.etuTp1.id_user];
    const regler = { taille_equipe: 2, date_limite_equipes: jourRelatif(0) };
    await sessions.admin.send("patch", `${url}/configuration-livrables`, regler).expect(403);
    await sessions.encadrant.send("patch", `${url}/configuration-livrables`, { ...regler, date_limite_equipes: jourRelatif(5) }).expect(400);
    await sessions.encadrant.send("patch", `${url}/configuration-livrables`, regler).expect(200);
    const reponse = await sessions.a.get(`${url}/etudiants-eligibles?limite=1`).expect(200);
    expect(reponse.body).toMatchObject({ total: 3, etudiants: [{ id_etudiant: expect.any(Number) }] });
    await sessions.a.send("put", `${url}/mon-equipe`, { membres: [membres[0]] }).expect(400);
    const concurrents = await Promise.all([sessions.a, sessions.b].map((session) => session.send("put", `${url}/mon-equipe`, { membres })));
    expect(concurrents.map((r) => r.status).sort()).toEqual([200, 403]);
    expect(await EquipeProjetFiliere.count({ where: { id_projet: p.id_projet } })).toBe(1);
    const { id_equipe } = concurrents.find((r) => r.status === 200).body;
    const equipe = `${url}/equipes/${id_equipe}`;
    await sessions.encadrant.send("patch", equipe, { membres, id_responsable: membres[0], motif: "changement_responsable" }).expect(200);
    await sessions.resp.get(equipe).expect(200);
    await sessions.admin.get(equipe).expect(403);
    expect((await sessions.encadrant.get(`${jalonUrl(p)}/rendus?etat=sans_equipe`).expect(200)).body.total).toBe(1);
    await lien(sessions.c, p).expect(409);
    await lien(sessions.b, p).expect(403);
    await lien(sessions.a, p).expect(200);
    expect((await sessions.b.get(`${jalonUrl(p)}/mon-rendu`).expect(200)).body.etat).toBe("rendu");
    await sessions.encadrant.send("patch", equipe, { membres, id_responsable: membres[1], motif: "changement_responsable" }).expect(409);
    await sessions.admin.send("patch", `${url}/configuration-livrables`, { mode_livrable: "individuel" }).expect(409);
    await sessions.enseignant.get(`${jalonUrl(p)}/rendus`).expect(403);
    await sessions.admin.get(`${jalonUrl(p)}/rendus`).expect(403);
    expect((await sessions.gestion.get(url).expect(200)).body.livrables.suivi).toMatchObject({ equipes: 1, rendus: 1 });
    await sessions.gestion.get(`${jalonUrl(p)}/rendus`).expect(403);
    await sessions.resp.get(`${jalonUrl(p)}/rendus`).expect(200);
    expect(await purgerProjetsFiliere(aLHeureDeLEcole(jourRelatif(94), "00:00"))).toBe(1);
    for (const modele of [EquipeProjetFiliere, MembreEquipeProjetFiliere, RenduProjetFiliere]) {
        expect(await modele.count({ where: { id_projet: p.id_projet } })).toBe(0);
    }
});

test("versions conditionnelles, cibles révoquées, jalons conservés et attestation séparée", async () => {
    const brouillon = await creer({ dates: [jourRelatif(-1), jourRelatif(2)], publier: false });
    const url = projetUrl(brouillon);
    const { body: ficheBrouillon } = await sessions.encadrant.get(url).expect(200).expect("Cache-Control", "private, no-store");
    expect(ficheBrouillon.livrables).toMatchObject({
        capacites: { suivre_rendus: true, attester_papier: false }, motif_attestation_papier: "projet_non_publie",
    });
    expect((await sessions.admin.get(url).expect(200)).body.livrables).not.toHaveProperty("motif_attestation_papier");
    await sessions.encadrant.send("put", `${jalonUrl(brouillon, 1)}/rendus-papier`, {
        id_etudiant: classe.etuTd1.id_user, remis_le: jourRelatif(0),
    }).expect(404);
    const { body: p } = await sessions.admin.send("patch", url, { etat: "publie" }).expect(200);
    const { body: fichePubliee } = await sessions.encadrant.get(url).expect(200);
    expect(fichePubliee.livrables.capacites.attester_papier).toBe(true);
    expect(fichePubliee.livrables).not.toHaveProperty("motif_attestation_papier");
    const rendu = `${jalonUrl(p)}/mon-rendu`;
    await anonymous().get(rendu).expect(401);
    await lien(sessions.a, p, {}).expect(428);
    await lien(sessions.a, p, undefined, 0, "http://example.test/rendu").expect(400);
    const concurrents = await Promise.all([lien(sessions.a, p), lien(sessions.a, p)]);
    expect(concurrents.map((r) => r.status).sort()).toEqual([200, 412]);
    // Après une confirmation perdue, la même précondition ne peut pas recréer le rendu.
    await lien(sessions.a, p).expect(412);
    const courant = await sessions.a.get(rendu).expect(200).expect("Cache-Control", "private, no-store");
    expect(courant.body.rendu).toMatchObject({ canal: "numerique", retard: true, lien: "https://example.test/rendu" });
    const nouveau = await lien(sessions.a, p, { "If-Match": courant.headers.etag }, 0, "https://example.test/nouveau").expect(200);
    expect(nouveau.headers.etag).not.toBe(courant.headers.etag);
    await lien(sessions.a, p, { "If-Match": courant.headers.etag }).expect(412);
    await sessions.admin.send("patch", url, { jalons: [{ titre: "Anonyme", date_jalon: jourRelatif(0) }] }).expect(409);
    await sessions.admin.send("patch", url, { jalons: [p.jalons[1]] }).expect(409);
    await sessions.admin.send("patch", url, { jalons: p.jalons.map((j) => ({ ...j, titre: "Révisé" })) }).expect(200);
    await sessions.admin.send("patch", `${url}/configuration-livrables`, {
        jalons: [{ id_jalon: p.jalons[0].id_jalon, type_livrable: null }],
    }).expect(409);

    const papier = `${jalonUrl(p, 1)}/rendus-papier`;
    const attestation = { id_etudiant: classe.etuTd1.id_user, remis_le: jourRelatif(0) };
    await sessions.resp.send("put", papier, attestation).expect(403);
    await sessions.encadrant.send("put", papier, { ...attestation, remis_le: jourRelatif(1) }).expect(400);
    const atteste = await sessions.encadrant.send("put", papier, attestation).expect(200);
    expect(atteste.body).toMatchObject({ canal: "papier", id_encadrant: classe.prof.id_user, remis_le: jourRelatif(0), fichier: null });
    await sessions.encadrant.send("put", papier, { ...attestation, remis_le: jourRelatif(-1) }).expect(409);
    const suiviPapier = `${jalonUrl(p, 1)}/rendus`;
    const { body: suiviPrive } = await sessions.encadrant.get(suiviPapier).expect(200).expect("Cache-Control", "private, no-store");
    const nomDe = ({ prenom, nom }) => ({ prenom, nom });
    expect(suiviPrive.rendus.map(({ deposant, attestant }) => ({ deposant, attestant })))
        .toEqual([{ deposant: nomDe(classe.etuTd1), attestant: nomDe(classe.prof) }]);
    await sessions.gestion.get(suiviPapier).expect(403);
    expect((await sessions.gestion.get(url).expect(200)).body.livrables.suivi).toEqual({ equipes: 0, rendus: 2, retards: 1, papier: 1 });

    await RoleCompte.create({ id_user: classe.profTd2.id_user, role: "etudiant" });
    try {
        await lien(sessions.enseignant, p).expect(403);
    } finally {
        await RoleCompte.destroy({ where: { id_user: classe.profTd2.id_user, role: "etudiant" } });
    }
    await Appartenir.create({ id_user_etudiant: classe.etuTd1.id_user, id_groupe: ancienGroupe.id_groupe });
    await Appartenir.destroy({ where: { id_user_etudiant: classe.etuTd1.id_user, id_groupe: classe.td1.id_groupe } });
    try {
        await sessions.a.get(rendu).expect(404);
        const { body: suiviNumerique } = await sessions.resp.get(`${jalonUrl(p)}/rendus?etat=en_retard`).expect(200);
        expect(suiviNumerique.rendus[0].deposant).toEqual(nomDe(classe.etuTd1));
        await classe.prof.update({ actif: false });
        await sessions.encadrant.get(`${jalonUrl(p)}/rendus`).expect(403);
    } finally {
        await classe.prof.update({ actif: true });
        await Appartenir.destroy({ where: { id_user_etudiant: classe.etuTd1.id_user, id_groupe: ancienGroupe.id_groupe } });
        await Appartenir.create({ id_user_etudiant: classe.etuTd1.id_user, id_groupe: classe.td1.id_groupe });
        await sessions.admin.send("delete", url).expect(204);
    }
});
