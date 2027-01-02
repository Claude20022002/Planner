"""Injecte une violation et neutralise sa règle pour contrôler les 14 détecteurs."""

import unittest
from unittest.mock import patch

from bench.verifier import HARD_CODES, hard, verify

from .fixtures import assignment, documents, example


def inject(code, p, values):
    first, second = p["lecons"]
    a, b = values
    if code == "c01_unassigned_slot":
        a["slot_id"] = None
    elif code == "c02_unknown_reference":
        a["slot_id"] = 99
    elif code in ("h01_room_clash", "h02_teacher_clash", "h03_group_clash"):
        b["slot_id"] = 1
        if code != "h01_room_clash":
            b["room_id"] = 2
        if code != "h02_teacher_clash":
            second["enseignants"] = [2]
        if code != "h03_group_clash":
            second["feuilles"] = [2]
    elif code == "h04_capacity":
        first["effectif"] = 35
    elif code == "h05_room_type":
        first["typeSalleRequis"] = "labo"
    elif code == "h06_equipment":
        first["equipementsRequis"] = ["poste"]
    elif code == "h07_room_required":
        a["room_id"] = None
    elif code == "h08_regime":
        first["regime"] = "autre"
    elif code == "h09_two_slots":
        first["longueur"] = 2
        a["slot_id"] = 2
    elif code == "h10_unavailable":
        first["longueur"] = 2
        p["voeux"].append(dict(type="INDISPONIBLE", enseignantId=1, creneauId=2))
    elif code == "h11_daily_minutes":
        first["longueur"] = 2
        p["parametres"]["maxMinutesJourGroupe"] = 60
    elif code == "h12_travel":
        b.update(slot_id=3, room_id=2)
        p["salles"][1]["campusId"] = 2
        p["parametres"]["trajets"] = {"1-2": 31}


class MutationTests(unittest.TestCase):
    def test_injected_and_neutralized_rules(self):
        for code in HARD_CODES:
            with self.subTest(code=code):
                p, assignments = example()
                self.assertEqual(verify(*documents(p, assignments))["hard"][code], 0)
                inject(code, p, assignments)
                args = documents(p, assignments)
                expected = 2 if code in ("h04_capacity", "h11_daily_minutes", "h12_travel") else 1
                # Capacité : 1 + 10 // 10. Plafond : 1 + 60 // 60.
                # Trajet : 30 < 31 pour le groupe et l'enseignant.
                result = verify(*args)
                self.assertEqual(result["hard"][code], expected)
                self.assertFalse(result["feasible"])
                self.assertTrue(result["details"][code])
                with patch.object(hard, code, lambda *_: None):
                    self.assertEqual(verify(*args)["hard"][code], 0)
                    with self.assertRaises(AssertionError):
                        self.assertEqual(verify(*args)["hard"][code], expected)

    def test_c02_references_and_pin(self):
        for case in ("absent", "duplicate", "unknown_lesson", "unknown_room", "moved_pin"):
            with self.subTest(case=case):
                p, values = example()
                if case == "absent":
                    values.pop()
                elif case == "duplicate":
                    values.append(dict(values[0]))
                elif case == "unknown_lesson":
                    values.append(assignment("autre", 1))
                elif case == "unknown_room":
                    values[0]["room_id"] = 99
                else:
                    p["lecons"][0].update(epinglee=True, creneau={"id": 1}, salle={"id": 2})
                result = verify(*documents(p, values))
                self.assertEqual(result["hard"]["c02_unknown_reference"], 1)
                self.assertFalse(result["complete"])

    def test_hard_boundaries(self):
        p, values = example()
        p["lecons"][0].update(longueur=2, effectif=34, typeSalleRequis="salle",
                              equipementsRequis=["tableau"])
        p["parametres"]["maxMinutesJourGroupe"] = 120
        p["voeux"].append(dict(type="INDISPONIBLE", enseignantId=1, creneauId=3))
        result = verify(*documents(p, values))["hard"]
        self.assertEqual(result["h04_capacity"], 1)  # 1 + 9 // 10.
        for code in ("h05_room_type", "h06_equipment", "h09_two_slots", "h10_unavailable", "h11_daily_minutes"):
            self.assertEqual(result[code], 0)
        p, values = example()
        values[1].update(slot_id=3, room_id=2)
        p["salles"][1]["campusId"] = 2
        self.assertEqual(verify(*documents(p, values))["hard"]["h12_travel"], 0)  # 30 min exactement.
        values[0]["room_id"] = None
        p["lecons"][0]["distanciel"] = True
        self.assertTrue(verify(*documents(p, values))["feasible"])
