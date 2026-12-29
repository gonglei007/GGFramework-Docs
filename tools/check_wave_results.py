"""Validate the recorded unsigned first-wave rehearsal, including prior failures."""
import re
from datetime import datetime
from check_first_wave import EVIDENCE, require
from check_wave_candidate import candidates, read


def sha(value):
    require(re.fullmatch('[a-f0-9]{64}', value), 'Expected SHA-256')


def check_network(evidence, archive):
    hosts = ('example.com', 'example.org')
    controls = {'missed': 'completed-after-native', 'normal': 'completed-after-native',
                'cancel': 'cancelled-after-native', 'freeze': 'main-loop-gap',
                'pending': 'native-still-pending'}
    for version, cases in [('63', 83), ('67', 98)]:
        line = evidence[version]
        require(line['player']['archive'] == archive and line['editMode'] == cases, version)
        sha(line['xmlSha256'])
        sha(line['downstreamLock'])
        require(set(line['raw']) == {f'{site}-{i:02}' for site in hosts for i in range(1, 11)}, 'Raw matrix')
        for row in line['raw'].values():
            require(row['native'] == '200' and row['curl'] == 0 and 0 < row['ms'] < 15000, 'HTTPS')
            sha(row['report'])
        require(set(line['controls']) == set(controls), 'Scenarios')
        for name, rows in line['controls'].items():
            require(len(rows) == (10 if name == 'missed' else 2), name)
            for outcome, ms, report in rows:
                expected = 'observed' if (name, version) == ('normal', '63') else controls[name]
                require(expected == outcome and ms > 0, name)
                sha(report)
        require(set(line['httpClientMs']) == {f'RangeHttps_{site}_{i:02}'
                                               for site in hosts for i in range(1, 11)}, 'Range matrix')
        require(all(t > 0 for t in line['httpClientMs'].values()), 'Invalid range duration')


def check_rounds(data, names, integrated=False):
    stages = read(EVIDENCE / 'demo-smoke-watchdog.json')['stages']
    stages['core-editmode'][0] += 5  # Shared-reader tests and three bounded-wait tests
    stages['editor-startup'] = stages['player-startup'] = [109]
    if integrated:
        stages['core-editmode'][0] += 2
        stages['editor-startup'] = stages['player-startup'] = [136]
        stages['editor-smoke'] = [272]
        stages['player-smoke'] = [271]
    require(data['stages'] == stages, 'Unexpected regression totals')
    rounds = data['rounds']
    require(set(rounds) == set('ABCD'), 'Missing rehearsal')
    for letter, row in rounds.items():
        require(row['changed'] == (sorted(names) if letter in 'BD' else []), 'Unexpected lock delta')
        reports = row['sha256']
        expected = {'results', 'performance'}
        if letter == 'D':
            if integrated:
                expected.add('delivery')
            expected.update('audio import leases lifecycle middleware motion pursuit rename scopes settlement'.split())
        require(set(reports) == {key + '.json' for key in expected}, 'Missing reports')
        for digest in reports.values():
            sha(digest)
        require([r['step'] for r in row['auth']] == ['login', 'renew', 'reject', 'relogin', 'logout'],
                'Missing authentication trace')
        for trace, requests in zip(row['auth'], (2, 3, 2, 2, 1)):
            require(trace['requests'] == requests and trace['completed'] == requests - 1,
                    'Incomplete session milestones')
        require(set(row['retryMs']) == {'editor','player'}, 'Missing download timing')
        for attempts in row['retryMs'].values():
            require(len(attempts) == 4 and sorted(attempts) == attempts and 0 <= attempts[0] <= attempts[-1] < 40000,
                    '404 retry sequence')
        if integrated:
            require(set(row['packageMs']) == {'editor', 'player'}, 'Missing package timing')
            for attempts in row['packageMs'].values():
                require(len(attempts) == 4 and sorted(attempts) == attempts and
                        0 <= attempts[0] <= attempts[-1] < 40000, 'Package retry sequence')
        check_timing(row['editorMs'], 600000 if integrated else 240000)
    for key in ('canonicalLock', 'canonicalManifest'):
        values = [rounds[letter][key] for letter in 'ABCD']
        require(values[:2] == values[2:] and values[0] != values[1], key)
        for digest in values:
            sha(digest)


def check_timing(t, limit=240000):
    require(t['ordinary'] + t['hot'] == t['total'] and 0 <= t['hot'] <= limit and
            0 < t['ordinary'] <= 200001 and t['phases'] == 23, 'Smoke budgets')


def check_endurance(series):
    require(len(series) == 10, 'Expected ten consecutive runs')
    last = None
    for i, row in enumerate(series, 1):
        require(row['i'] == i and row['checks'] == 269 and row['timings'] == 23 and
                row['exit'] == 0 and row['lockStable'], 'Editor endurance')
        start, finish = map(datetime.fromisoformat, (row['start'], row['finish']))
        require(start < finish and (last is None or last <= start), 'Overlapping Editor runs')
        last = finish
        sha(row['log'])
        sha(row['report'])
        samples = row['preflight']
        require([v['consecutive'] for v in samples] == [1, 2] and
                all(v['batch'] == 0 and v['freeCommitGiB'] >= 9 and v['queue'] <= 5 for v in samples),
                'Missing preflight')
        check_timing(row['timing'])


def main():
    data = read(EVIDENCE / 'wave-rehearsal.json')
    require(data['signoff'] is None and data['physicalInput'] == 'pending', 'Unsigned rehearsal only')
    names = []
    for repo, _, record in candidates():
        row = data['packages'][repo]
        require(row['files'] == len(record['files']) and
                all(row[k] == record[k] for k in ('version', 'commit', 'sha256', 'guids', 'apiSha256', 'types')), repo)
        names.append(record['name'])
    require(data['revision'] == '8dfdd6ffd344dfdc7568cf6e61a57f61d2fbd879' and
            data['ggResource']['revision'] == '878615dfa5dac363583c5ecae291d73bfec8fd01',
            'Unexpected rehearsal source')
    for repo, _, record in candidates():
        pin = data['pins']['A'][record['name']]
        require(pin['source'] == 'git' and pin['hash'].startswith(
            {'Core': '7bb636f', 'GGNetwork': '87067bb', 'GGUI': '12fa7c7'}[repo]), 'Preview pin')
        installed = data['pins']['B'][record['name']]
        require(installed['version'] == 'file:../../../archives/' + record['archive'] and
                installed['source'] == 'local-tarball' and installed['dependencies'] == record['dependencies'],
                'Candidate pin')
    check_network(data['network'], data['packages']['GGNetwork']['sha256'])
    probe = data['fileCommit']
    require(all(probe[k] == value for k, value in data['network']['67']['player'].items()), 'File probe provenance')
    require(len(probe['logHashes']) == 3 and probe['example']['interrupt']['parts'] == 1 and
            probe['example']['restart']['parts'] == 0 and probe['example']['restart']['exit'] == 0,
            'Interrupted transfer')
    check_rounds(data, names)
    merged = data['merged']
    require(merged['revision'] == data['integration'] and merged['base'] == data['integrationBase'] and
            len(merged['embedded']) == 9, 'Missing integrated baseline')
    require(merged['rounds']['A']['canonicalLock'] == '3525a362caf809c3ee4894f94f2baf44f78279bdde972786279067e0a60bea82',
            'Integrated lock changed')
    overlap = merged['overlap']
    times = [datetime.fromisoformat(overlap[k].replace('Z', '+00:00')) for k in
             ('apkCommandUtc', 'editorStart', 'editorEnd', 'apkVerifiedUtc')]
    require(overlap['apkSource'] == merged['base'] and overlap['sameMachine'] and
            overlap['device'] == 'NotRun' and all(a < b for a, b in zip(times, times[1:])),
            'Check the single concurrent rollback observation')
    require(merged['import']['firstExit'] == 'timeout' and merged['import']['gitResolved'] == 26, 'Import history')
    check_rounds(merged, names, True)
    check_endurance(data['endurance'])
    require(data['cold']['revision'] == data['revision'] and data['cold']['code'] == 0, 'Cold import')
    for name, total, ok in [('unrestricted', 3, True), ('limitedTrial', 2, False)]:
        case = data[name]
        require(len(case['trial']) == total and case['trial'][-1]['exit'] != 0 and
                case['build']['ok'] is ok, 'Preserve Android concurrent failures')
    require(data['android'] and data['android'][0]['report'] == data['unrestricted']['report'],
            'Missing separate APK evidence')
    for job in data['android']:
        sha(job['report'])
        sha(job['apk'])
        require(job['ok'], 'Android build')
    compiled = data['compilation']
    require(set(compiled['dlls']) == {'GGFramework.Core.Runtime', 'GGFramework.GGNetwork.Runtime',
                                      'GGFramework.GGUI.Runtime'}, 'Expected three assemblies')
    require(compiled['minFreeMiB'] >= 2048 and compiled['waitMs'] >= 0, 'Missing build headroom')
    sha(data['compilerFailure']['error'])
    sha(compiled['source'])
    for value in compiled['dlls'].values():
        sha(value)
    for row in data['endurance']:
        require(set(row['overlap']) == set(compiled['dlls']) and min(row['overlap'].values()) > 0,
                'Missing concurrent build')
    require(compiled['count'] >= sum(sum(r['overlap'].values()) for r in data['endurance']), 'Overlap totals')
    require(sum(row['clients'] for row in data['endurance']) == len(data['exitClients']), 'Pending compiler client')
    for case in ['form', 'settlement', 'launcher', 'reimport', 'player']:
        sha(data['initialD'][case])
    print('Verified recorded results. License, signatures and physical input remain pending.')


if __name__ == '__main__':
    main()
