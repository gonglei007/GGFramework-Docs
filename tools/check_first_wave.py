"""Verify the first-wave preparation evidence. No Unity installation or Git checkout changes."""
from collections import Counter
from pathlib import Path
import argparse
import gzip
import io
import hashlib
import json
import re
import subprocess
import tarfile

DOCS = Path(__file__).resolve().parents[1]
EVIDENCE = DOCS / 'roadmap/evidence'
BASELINES = {'Core': 'core-1.0.0-rc.2', 'GGNetwork': 'transport-1.0.0-rc.1', 'GGUI': 'ugui-1.0.0-rc.1'}


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def api(path):
    # Keep overload multiplicity and the declaring type, even for nested types.
    result = Counter()
    current = None
    for line in path.read_text(encoding='utf-8-sig').splitlines():
        if not line.strip():
            continue
        if line.startswith('  '):
            require(current is not None, f'{path}: member before type')
            result[current, line.strip()] += 1
        else:
            current = line.strip()
            require(not result[current, ''], f'{path}: duplicate type {current}')
            result[current, ''] += 1
    return result


def check_api(repo, evidence):
    old = api(EVIDENCE / (BASELINES[repo] + '-api.txt'))
    snapshot = EVIDENCE / 'r4-preparation' / (repo + '-api.txt')
    require(digest(snapshot.read_bytes().replace(b'\r\n', b'\n')) == evidence['apiSha256'], repo + ' API snapshot')
    new = api(snapshot)
    require(sum(1 for _, member in new if not member) == evidence['types'], repo + ' types')
    added, removed = new - old, old - new
    expected = Counter()
    if repo == 'GGUI':
        # Documented source break from preview.4. The hosted package requires an explicit UIHost.
        expected['GGFramework.GGUI.UIImplementationResolver',
                 'System.Func`1[GGFramework.GGUI.IUIImplementation] LegacyDefault'] = 1
    require(removed == expected, f'{repo}: review removed members {removed}')
    if repo == 'GGNetwork':
        names = {'GGFramework.GGNetwork.Transport.' + name for name in ('TransferFailure', 'RangeTransport')}
        require({t for t, _ in added} == names and sum(added.values()) == 9, f'Transport changes {added}')
    else:
        require(not added, f'{repo}: review additions {added}')
    print(f'{repo}: {evidence["types"]} types, +{sum(added.values())} / -{sum(removed.values())} declarations vs RC')


def digest(data):
    return hashlib.sha256(data).hexdigest()


def check_archive(folder, record):
    name = record['archive']
    require(Path(name).name == name, name)
    path = folder / name
    require(digest(path.read_bytes()) == record['sha256'], name + ' SHA-256')
    files = record['files']
    with tarfile.open(path, 'r:gz') as archive:
        require(Counter(m.name for m in archive) == Counter('package/' + f for f in files), name + ' inventory')
        for entry in archive:
            require(entry.isfile(), entry.name)
            body = archive.extractfile(entry).read()
            require(digest(body) == files[entry.name[8:]], entry.name)
            if entry.name == 'package/package.json':
                manifest = json.loads(body)
                require(manifest['name'] == record['name'] and manifest['version'] == record['version']
                        and manifest.get('dependencies', {}) == record['dependencies'], name + ' manifest')
    print(f'{name}: {len(files)} files, exact archive match')


def check_source(folder, repo, record, rebuild):
    commit = record['commit']
    require(re.fullmatch('[a-f0-9]{40}', commit), repo + ' revision')
    checkout = folder / ('GGFramework-' + repo)
    paths = record.get('sourcePaths', {})
    for f in record['files']:
        require(all(part not in ('', '.', '..') for part in f.split('/')) and ':' not in f and '\\' not in f, f)
    sources = [paths.get(f, f) for f in record['files']]
    require(len(set(sources)) == len(sources), repo + ' duplicate input')
    # Read only the pinned package inputs, without executing the upstream exporter.
    raw = subprocess.check_output(['git', '-C', str(checkout), 'archive', '--format=tar', commit, '--', *sources])

    contents = {}
    with tarfile.open(fileobj=io.BytesIO(raw)) as tree:
        for dest, expected in record['files'].items():
            item = tree.getmember(paths.get(dest, dest))
            require(item.isfile(), item.name)
            data = tree.extractfile(item).read().replace(b'\r\n', b'\n')
            if dest == 'package.json':
                manifest = json.loads(data)
                require(manifest['version'] == record['preview'], repo + ' preview')
                manifest['version'] = record['version']
                data = (json.dumps(manifest, indent=2, ensure_ascii=False) + '\n').encode()
            require(digest(data) == expected, repo + ': ' + dest)
            contents[dest] = data
    print(f'{repo}: {len(sources)} source files verified')
    if rebuild:
        output = io.BytesIO()
        with gzip.GzipFile(filename='', mode='wb', fileobj=output, mtime=0) as gz:
            with tarfile.open(mode='w', fileobj=gz) as archive:
                for path, data in sorted(contents.items()):
                    info = tarfile.TarInfo('package/' + path)
                    info.size = len(data)
                    archive.addfile(info, io.BytesIO(data))
        require(digest(output.getvalue()) == record['sha256'], 'Archive digest differs. Check Python and zlib versions.')
        name = record['archive']
        require(Path(name).name == name and name.endswith('.tgz'), name)
        with (rebuild / name).open('xb') as file:
            file.write(output.getvalue())
        check_archive(rebuild, record)


def check_results(data):
    require(data['scope'] == 'Local rehearsal only' and data['licenseApproved'] is False
            and data['signed'] is False and data['physicalInput'] == 'NotRun', 'unexpected release status')
    versions = {'21': '2021.3.45f1', '63': '6000.3.13f1', '67': '6000.7.0f1'}
    for name in ('C21', 'C63', 'C67', 'N63', 'N67', 'U63', 'U67', 'U67p6'):
        host = data['independent'][name]
        code = name[0]
        package = data['packages'][{'C': 'Core', 'N': 'GGNetwork', 'U': 'GGUI'}[code]]
        require(host['unity'] == versions[name[1:3]], name)
        runs = host['runs']
        previous = {'C': '0.3.0', 'N': '0.1.0-preview.5', 'U': '0.1.0-preview.4'}[code]
        if name == 'U67p6':
            previous = '0.1.0-preview.6'
        require(runs['baseline']['lockSha256'] == runs['rollback']['lockSha256'], name + ' rollback')
        require(len({runs[k]['fingerprintSha256'] for k in ('baseline', 'upgrade', 'rollback')}) == 1,
                name + ' fixture')
        if code == 'C':
            require(host['editMode']['passed'] == 115, name)
        stages = ['baseline', 'upgrade', 'rollback']
        if name != 'U67p6':
            stages.append('player-build' if code == 'C' else 'clean')
        for stage in stages:
            run = runs[stage]
            version = previous if stage in ('baseline', 'rollback') else package['version']
            require(run['version'] == version, name + ' ' + stage)
            if code == 'C' and stage != 'player-build':
                continue
            rounds = 2 if stage in ('player-build', 'clean') else 1
            checks = {'C': 20, 'N': 30, 'U': 52}[code]
            require(len(run['players']) >= rounds and all(p['checks'] == checks for p in run['players']),
                    name + ' ' + stage + ' Player')
    for line, count in [('63', 63), ('67', 78)]:
        suite = data['consumers'][versions[line]]
        require(sum(suite['suites'].values()) == suite['passed'] == count
                and suite['suites']['R4.Tests.dll'] == 9, 'downstream ' + line)
        require(data['ownership'][versions[line]]['passed'] == 4, 'UIHost ' + line)
    demo = data['demo']
    require(len(demo['stages']) == 11 and all(s['exit'] == 0 for s in demo['stages']), 'Demo stages')
    require(demo['lockLfSha256']['baseline'] == demo['lockLfSha256']['rollback']
            and demo['lockSha256']['up'] == demo['lockSha256']['again'], 'Demo lock')
    require(set(demo['playerSha256']) == {'performance', 'settlement', 'motion', 'pursuit',
                                         'audio', 'lifecycle', 'leases'}, 'Player probes')
    extra = data['supplement']
    require(extra['lockSha256'] == demo['lockSha256']['up']
            and extra['unity'] == demo['unity'] and extra['graphics'] == 'Direct3D11'
            and set(extra['playerSha256']) == set(demo['playerSha256']) | {'middleware'}, 'Player supplement')
    trials = extra['channelTrials']
    require([row['exitAt'] for row in trials] == ['Initializing', 'LoggingIn'], 'channel cases')
    for i, row in enumerate(trials):
        require(row['posted'] == row['pumped'] == 4 + i and row['destroyed'] == row['disposed'] == 2
                and row['queued'] == 0 and row['starts'] == 2 and row['logins'] == 1
                and row['retryIsolated'] and row['lateIsolated'] and row['duplicateIsolated'], 'channel cleanup')

    print('Rehearsal evidence consistent. HTTPS failures retained:', len(data['httpsFailures']))



def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--archives', type=Path, help='directory containing the exact local .tgz files')
    parser.add_argument('--sources', type=Path, help='parent of the three local GGFramework repositories')
    parser.add_argument('--rebuild', type=Path, help='reproduce the local unsigned rehearsal only, in a new directory')
    args = parser.parse_args()
    if args.rebuild:
        if not args.sources:
            parser.error('--rebuild requires --sources')
        args.rebuild.mkdir()
    data = json.loads((EVIDENCE / 'r4-preparation/results.json').read_text(encoding='utf-8'))
    check_results(data)
    for repo in BASELINES:
        record = data['packages'][repo]
        check_api(repo, record)
        if args.archives:
            check_archive(args.archives, record)
        if args.sources:
            check_source(args.sources, repo, record, args.rebuild)


if __name__ == '__main__':
    main()
