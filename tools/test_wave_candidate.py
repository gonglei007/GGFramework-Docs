import json
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path

from check_wave_candidate import candidates, check_install, distribution_gaps


class CandidateChecks(unittest.TestCase):
    def test_latest_selection(self):
        selected = {repo: entry for repo, _, entry in candidates()}
        self.assertEqual({k: (v['version'], len(v['files'])) for k, v in selected.items()}, {
            'Core': ('1.0.0-pre.2', 74), 'GGNetwork': ('1.0.0-pre.2', 24), 'GGUI': ('1.0.0-pre.1', 79)})
        self.assertTrue(selected['GGNetwork']['commit'].startswith('371b97c'))

    def test_rehearsal_without_license(self):
        self.assertEqual(distribution_gaps({'version': '1.0.0-pre.2'}, set()),
                         ['version', 'manifest license', 'LICENSE.md'])

    def test_file_does_not_replace_manifest(self):
        self.assertEqual(distribution_gaps({'version': '1.0.0', 'license': ' '}, {'LICENSE.md'}),
                         ['manifest license'])

    def test_manifest_does_not_replace_file(self):
        self.assertEqual(distribution_gaps({'version': '1.0.0', 'license': 'MIT'}, set()), ['LICENSE.md'])

    def test_detect_unrelated_drift(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            (p / 'Packages').mkdir()
            packages = {f'com.gonglei.ggframework.test{i}': {'depth': 1} for i in range(25)}
            packages.update({f'external{i}': {'depth': 1} for i in range(60)})
            packages['external2'] = {'depth': 0, 'source': 'git', 'version': 'repo#abc'}
            baseline = p / 'baseline.json'
            baseline.write_text(json.dumps(dict(dependencies=packages)))
            (p / 'Packages/manifest.json').write_text('{"dependencies": {}}')
            packages['external1']['hash'] = 'changed'
            (p / 'Packages/packages-lock.json').write_text(json.dumps(dict(dependencies=packages)))
            with self.assertRaisesRegex(ValueError, 'unmodified Demo'):
                check_install(p, [], baseline, False)
            # Isolate the drift check from the fixed revision gate for this synthetic lock.
            with patch('check_wave_candidate.digest', return_value='b3b387b86e6e8c8c188400cbc7f3069a503924f46b8532c4fb667252c8a97c20'):
                with self.assertRaisesRegex(ValueError, 'direct reference drift'):
                    check_install(p, [], baseline, False)
                (p / 'Packages/manifest.json').write_text('{"dependencies":{"external2":"repo#abc"}}')
                with self.assertRaisesRegex(ValueError, 'dependency drift'):
                    check_install(p, [], baseline, False)


if __name__ == '__main__':
    unittest.main()
