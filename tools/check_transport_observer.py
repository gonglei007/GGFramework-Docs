"""Verify the archived Transport observer rehearsal, independently of the older R4 package."""
import argparse
from collections import Counter
import json
from pathlib import Path

from check_first_wave import EVIDENCE, check_archive, check_source, require


def verify(data):
    builds = data['builds']
    require(builds['baseline'] == builds['before'] == builds['rollback'], 'Rollback drift')
    require(builds['upgrade'] == builds['after'], 'Upgrade drift')
    require(len({v['api'] for v in builds.values()}) == 1, 'API drift')
    package = data['transport']
    for item in (builds['after'], builds['after63'], data['demo']['overrides'][package['name']]):
        require(item['version'] == package['version'] and
                item.get('archive', item.get('sha256')) == package['sha256'], 'Candidate mismatch')
    require(len(data['demo']['stages']) == 11 and not any(data['demo']['stages'].values()), 'Demo')
    local, tls, public = data['local'], data['tlsSilent'], data['public']
    rows = local + tls + public
    require(len({r['id'] for r in rows}) == len(rows), 'Duplicate trial')
    for row in rows:
        require(row['build'] in builds and row['loopback'] == 29 and
                row['sent'] == row['released'] == 1 and row['inFlightAfter'] == 0, row['id'])
    cases = Counter()
    for row in local:
        name = row['id']
        case = name.rsplit('-', 1)[1]
        cases[case] += 1
        if name.startswith('post'):
            start, end = data['demo']['bundleBuildUtcMs']
            require(start <= row['start'] < row['begin'] + row['elapsed'] <= end, name)
        if case == 'pending':
            require(row['done'] == row['event'] == -1 and row['abort'] and
                    row['elapsed'] >= 15000 and 'sent' not in row['server'], name)
        elif case == 'freeze':
            require(row['obs'] == 'main-loop-gap' and row['gap'] >= 15000 and row['status'] == 200
                    and row['server']['sent'] < 15000 <= row['elapsed'] and row['exit'] == 1, name)
        elif case == 'missed':
            require(row['event'] >= 0 and row['pending'] > 0, name)
            if row['build'] == 'before':
                require(row['abort'] and row['elapsed'] >= 15000 and
                        row['task'] == 'WaitingForActivation', name)
            else:
                require(not row['abort'] and row['elapsed'] < 15000 and row['status'] == 200
                        and row['task'] == 'RanToCompletion' and row['exit'] == 0, name)
        elif case == 'normal':
            require(row['exit'] == 0 and row['status'] == 200, name)
        elif case == 'cancel':
            require(row['exit'] == 0 and row['task'] == 'Canceled', name)
    require(cases == dict.fromkeys(('normal', 'missed', 'cancel', 'pending', 'freeze'), 10), 'Fixtures')
    require(len(tls) == 4 and all(not r['passed'] and r['status'] == 0 and
            11000 <= r['elapsed'] < 15000 for r in tls), 'Silent TLS')
    require(len(public) == 75 and sum(r['passed'] for r in public) == 24, 'Retain all trials')
    for row in public:
        require(row['task'] == 'RanToCompletion' and row['event'] >= 0 and row['elapsed'] < 15000
                and row['passed'] == (row['exit'] == 0 and row['status'] == 200), row['id'])
    aligned = Counter((r['build'], r['site']) for r in public if r['id'].startswith('aligned/')
                      and r['passed'] and r['curlExit'] == 0)
    require(aligned == {(b, h): 2 for b in ('after', 'after63')
                        for h in ('example.com', 'example.org')}, 'Aligned matrix')
    print('Transport observer: 50 fixtures, 4 TLS controls, 24/75 public, 8/8 aligned')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sources', type=Path, help='parent of GGFramework-GGNetwork')
    parser.add_argument('--archives', type=Path, help='directory containing the unsigned pre.2 archive')
    args = parser.parse_args()
    report = json.loads((EVIDENCE / 'transport-observer.json').read_bytes())
    verify(report)
    if args.sources:
        check_source(args.sources, 'GGNetwork', report['transport'], None)
    if args.archives:
        check_archive(args.archives, report['transport'])
