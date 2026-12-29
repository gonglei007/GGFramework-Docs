"""Verify the pinned three-package rehearsal. Never edits a project or grants release approval."""
import argparse
import io
import json
import subprocess
import re
import tarfile
from pathlib import Path

from check_first_wave import EVIDENCE, check_api, check_archive, check_source, digest, require

PACKAGES = ('Core', 'GGNetwork', 'GGUI')
ASSEMBLIES = ('GGFramework.Core.Runtime', 'GGFramework.GGNetwork.Runtime', 'GGFramework.GGUI.Runtime')


def read(path):
    return json.loads(path.read_bytes())


def candidates():
    old = read(EVIDENCE / 'r4-preparation/results.json')['packages']
    followup = read(EVIDENCE / 'transport-observer.json')
    for repo, assembly in zip(PACKAGES, ASSEMBLIES):
        previous = old[repo]
        record = previous.copy()
        if repo == 'GGNetwork':
            record.update(followup['transport'])
            for build in ('after', 'after63'):
                receipt = followup['builds'][build]
                require(receipt['archive'] == record['sha256'] and receipt['api'] == previous['apiSha256'],
                        build + ' changed archive or API')
        override = followup['demo']['overrides'][record['name']]
        require(override == dict(version=record['version'], sha256=record['sha256'], files=len(record['files'])),
                repo + ' mismatched rehearsal')
        yield repo, assembly, record


def inspect_package(folder, assembly, record):
    check_archive(folder, record)
    with tarfile.open(folder / record['archive'], 'r:gz') as archive:
        def body(path):
            return archive.extractfile('package/' + path).read()

        files = set(record['files'])
        require({'README.md', 'CHANGELOG.md', 'package.json'} <= files, 'Missing package documents')
        require(all(body(p).strip() for p in ('README.md', 'CHANGELOG.md')), 'Empty package documents')
        guids = {}
        assemblies = []
        for path in files:
            if path.endswith('.meta'):
                ids = re.findall(rb'^guid: ([0-9a-f]{32})\s*$', body(path), re.M)
                require(len(ids) == 1 and ids[0] not in guids.values(), 'Invalid or duplicate GUID in ' + path)
                guids[path] = ids[0]
            if path.startswith('Runtime/') and path.endswith('.asmdef'):
                assemblies.append(json.loads(body(path))['name'])
            if path.endswith(('.cs', '.asmdef')):
                require(path + '.meta' in files, 'Missing metadata for ' + path)
        require(assemblies == [assembly] and len(guids) == record['guids'], 'Assembly or GUID drift')
        manifest = json.loads(body('package.json'))
        return guids, distribution_gaps(manifest, files)


def distribution_gaps(manifest, files):
    # Presence checks only. Ownership, third-party terms and approvals are separate decisions.
    gaps = []
    if manifest['version'] != '1.0.0':
        gaps.append('version')
    if not manifest.get('license', '').strip():
        gaps.append('manifest license')
    if 'LICENSE.md' not in files:
        gaps.append('LICENSE.md')
    return gaps


def check_prefab_guids(sources, ggui):
    revision = 'e9fd344bde99ac684ffe63c7fc21e8a278a23066'
    raw = subprocess.check_output(['git', '-C', str(sources / 'GGFramework-GGUI'), 'archive',
                                   '--format=tar', revision, '--', 'UGUI'])
    count = 0
    with tarfile.open(fileobj=io.BytesIO(raw)) as old:
        for member in old:
            if member.isfile() and member.name.endswith('.meta'):
                old_path = member.name[len('UGUI/'):]
                guid = re.findall(rb'^guid: ([0-9a-f]{32})\s*$', old.extractfile(member).read(), re.M)
                require(len(guid) == 1 and ggui.get(old_path) == guid[0], 'Prefab GUID drift: ' + old_path)
                count += 1
    require(count == 43, 'Unexpected preview.4 inventory')
    print('GGUI: 43 preview.4 metadata paths and GUIDs preserved')


# A Git subpackage cache suffix can differ from the commit prefix.
def verify_preview(root, entry, sources):
    repo, prefix = {
        'core': ('Core', ''),
        'transport': ('GGNetwork', 'Transport/'),
        'ugui': ('GGUI', 'UGUI/'),
    }[read(root / 'package.json')['name'].split('.')[-1]]
    raw = subprocess.check_output(['git', '-C', str(sources / ('GGFramework-' + repo)), 'archive',
                                   '--format=tar', entry['hash'], '--', prefix + 'Runtime', prefix + 'package.json'])
    with tarfile.open(fileobj=io.BytesIO(raw)) as tree:
        for member in tree:
            if member.isfile():
                file = root / member.name[len(prefix):]
                require(file.read_bytes().replace(b'\r\n', b'\n') ==
                        tree.extractfile(member).read().replace(b'\r\n', b'\n'), repo + ' preview ' + file.name)


def check_install(project, records, baseline, upgraded, sources=None):
    deps = read(project / 'Packages/packages-lock.json')['dependencies']
    original = read(baseline)
    canonical = json.dumps(original, sort_keys=True, separators=(',', ':')).encode()
    stamp = digest(canonical)
    integrated = '3525a362caf809c3ee4894f94f2baf44f78279bdde972786279067e0a60bea82'
    require(stamp in {integrated,
        'b3b387b86e6e8c8c188400cbc7f3069a503924f46b8532c4fb667252c8a97c20',  # 9ca1020
        'f448d3fc6fb8f3b35ab123d8dfa0beb456768b5d3382b10a0bfd93842741d0da',  # 8dfdd6f
    }, 'Expected the unmodified Demo lock (9ca1020, 8dfdd6f or d12c4fa or 89420f8)')
    expected = original['dependencies']
    extra = 9 if stamp == integrated else 0
    require(len(expected) == 85 + extra and sum(k.startswith('com.gonglei.ggframework.') for k in expected) == 25 + extra,
            'Unexpected Demo baseline')
    manifest = read(project / 'Packages/manifest.json')['dependencies']
    for name, entry in expected.items():
        if entry.get('source') == 'embedded':
            package = read(project / 'Packages' / name / 'package.json')
            require(name not in manifest and package['name'] == name and
                    package.get('dependencies', {}) == entry['dependencies'], name + ' embedded manifest drift')
        if entry['depth'] == 0 and entry['source'] == 'git' and name not in {r['name'] for r in records}:
            require(manifest.get(name) == entry['version'], name + ' direct reference drift')
    for record in records:
        name = record['name']
        entry = deps[name]
        require(manifest[name] == entry['version'] and entry['depth'] == 0, name + ' manifest')
        if upgraded:
            require(entry['source'] == 'local-tarball' and entry['version'].startswith('file:')
                    and entry['dependencies'] == record['dependencies'], name + ' source')
            archive = project / 'Packages' / entry['version'][5:]
            require(digest(archive.read_bytes()) == record['sha256'], name + ' installed archive')
            expected[name] = entry
        else:
            require(entry['source'] == 'git' and entry['hash'] == expected[name]['hash'], name + ' rollback')
        cache = project / 'Library/PackageCache'
        version = record['version'] if upgraded else record['preview']
        roots = [p for p in cache.glob(name + '@*') if (p / 'package.json').is_file()
                 and read(p / 'package.json')['version'] == version]
        require(len(roots) == 1 and read(roots[0] / 'package.json')['name'] == name, name + ' cache')
        if upgraded:
            for path, sha in record['files'].items():
                require(digest((roots[0] / path).read_bytes()) == sha, name + ' cache mismatch ' + path)
        elif sources:
            verify_preview(roots[0], entry, sources)
    require(deps == expected, 'Unexpected dependency drift')
    print('Demo installation verified:', len(deps), 'resolved entries')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--package', choices=PACKAGES)
    parser.add_argument('--sources', type=Path, help='Directory containing the pinned Git repositories')
    parser.add_argument('--archives', type=Path)
    parser.add_argument('--rebuild', type=Path, help='New output directory')
    parser.add_argument('--project', type=Path, help='Imported Demo unity_project directory')
    parser.add_argument('--baseline', type=Path, help='Original, unmodified packages-lock.json')
    parser.add_argument('--stage', choices=('preview', 'candidate'))
    args = parser.parse_args()
    if args.rebuild:
        if not args.sources:
            parser.error('--rebuild requires --sources')
        args.rebuild.mkdir()
    if any((args.project, args.stage, args.baseline)) and not all((args.project, args.stage, args.baseline)):
        parser.error('Supply --project, --stage and --baseline together')
    if args.project and args.package:
        parser.error('Check all three packages for an installation')
    seen = set()
    selected = []
    for repo, assembly, record in candidates():
        if args.package and args.package != repo:
            continue
        check_api(repo, record)
        if args.sources:
            check_source(args.sources, repo, record, args.rebuild)
        if args.archives or args.rebuild:
            ids, gaps = inspect_package(args.archives or args.rebuild, assembly, record)
            if repo == 'GGUI' and args.sources:
                check_prefab_guids(args.sources, ids)
            require(not seen.intersection(ids.values()), repo + ' GUID collision')
            seen.update(ids.values())
            print(repo, 'rehearsal only. Pending:', ', '.join(gaps))
        selected.append(record)
    if args.project:
        check_install(args.project, selected, args.baseline, args.stage == 'candidate', args.sources)
    print('Unsigned rehearsal. Physical input remains pending.')


if __name__ == '__main__':
    main()
