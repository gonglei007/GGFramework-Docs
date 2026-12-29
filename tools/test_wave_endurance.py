"""The P0 record must fail closed when provenance, overlap or status changes."""
from copy import deepcopy
import json
import unittest

from check_first_wave import EVIDENCE
from check_p0_endurance import check


class EnduranceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.wave = json.loads((EVIDENCE / "wave-rehearsal.json").read_text(encoding="utf-8"))
        cls.record = json.loads((EVIDENCE / "p0-endurance.json").read_text(encoding="utf-8"))

    def test_record(self):
        check(self.record, self.wave)

    def test_negative_controls(self):
        for name, edit in (
            ("duplicated trial", lambda d: d["paired"]["rounds"][1].update(i=1)),
            ("mixed source", lambda d: d["assembly"]["rounds"][0].update(revision=d["revision"])),
            ("wrong reply", lambda d: d["paired"]["rounds"][0]["auth"][2].__setitem__(0, 200)),
            ("missing build", lambda d: d["paired"]["rounds"][0].update(overlap=[])),
            ("overload", lambda d: d["paired"]["builds"][0]["compiler"].update(peak=16)),
            ("lost lock", lambda d: d["assembly"]["rounds"][-1].update(lockStable=False)),
            ("unverified input", lambda d: d.update(pending=[])),
        ):
            with self.subTest(name):
                data = deepcopy(self.record)
                edit(data)
                with self.assertRaises(ValueError):
                    check(data, self.wave)
