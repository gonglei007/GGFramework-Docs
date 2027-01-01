"""Check the exact private evidence consumed by the paired-run summary."""
import importlib.util
from pathlib import Path
import unittest


spec = importlib.util.spec_from_file_location(
    "pressure", Path(__file__).parent / "first-wave" / "summarize_pressure.py")
pressure = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pressure)


class AdmissionTests(unittest.TestCase):
    def test_exact_threshold(self):
        first = dict(consecutive=1, native=True, busy=False, load=2, batch=1,
                     freeCommitGiB=8.0, freeCommitMiB=8192, queue=5)
        second = dict(first, consecutive=2)
        self.assertTrue(pressure.admitted([first, second]))
        for change in (dict(freeCommitMiB=8191), dict(freeCommitMiB=None),
                       dict(sampleError="CimException"), dict(queue=6), dict(busy=True),
                       dict(load=1), dict(native=False), dict(batch=2), dict(consecutive=1)):
            with self.subTest(change=change):
                self.assertFalse(pressure.admitted([first, dict(second, **change)]))
        self.assertFalse(pressure.admitted([second]))
        del first["freeCommitMiB"]
        self.assertFalse(pressure.admitted([first, second]))

    def test_sampling_resumes_after_commit_exhaustion(self):
        from unittest.mock import patch
        spec = importlib.util.spec_from_file_location(
            "machine", Path(__file__).parent / "first-wave" / "sample_machine.py")
        machine = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(machine)
        exhausted = OSError()
        exhausted.winerror = 1455
        with patch.object(machine, "measure", side_effect=[exhausted, {"ok": 1}, OSError()]):
            self.assertEqual(1455, machine.observe()["sampleError"])
            self.assertEqual({"ok": 1}, machine.observe())
            with self.assertRaises(OSError):
                machine.observe()
