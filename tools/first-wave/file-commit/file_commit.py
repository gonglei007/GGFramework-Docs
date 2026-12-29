"""Build a disposable Windows Player and exercise interruption before atomic replacement."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import time

EXPECTED = ['locked destination preserved', 'interrupted before commit', 'orphan isolated by owner',
            'collision rejected and reservation released', 'retry committed']


def exercise(player, tools, folder):
    folder.mkdir()
    port = folder / 'port.txt'
    server = subprocess.Popen(['node', tools / 'server.mjs', port], creationflags=subprocess.CREATE_NO_WINDOW)
    result = {}
    try:
        for _ in range(200):
            if port.exists() and port.stat().st_size:
                break
            time.sleep(.05)
        endpoint = f'http://127.0.0.1:{int(port.read_text())}'
        for phase, expected in [('interrupt', 1), ('restart', 0)]:
            log = folder / (phase + '.log')
            with subprocess.Popen([player, '-batchmode', '-nographics', '-logFile', log,
                                   '--fixture', folder, '--transport-url', endpoint, '--phase', phase],
                                  creationflags=subprocess.CREATE_NO_WINDOW) as process:
                try:
                    if phase == 'interrupt':
                        deadline = time.monotonic() + 90
                        marker = folder / 'events.txt'
                        while time.monotonic() < deadline and process.poll() is None:
                            if marker.exists() and marker.read_text(encoding='utf-8-sig').splitlines() == EXPECTED[:2]:
                                process.terminate()
                                break
                            time.sleep(.05)
                        else:
                            raise ValueError('Missed the interruption marker')
                    process.wait(timeout=100)
                finally:
                    if process.poll() is None:
                        process.terminate()
            events = (folder / 'events.txt').read_text(encoding='utf-8-sig').splitlines()
            content = (folder / 'catalog.dat').read_bytes()
            before = phase == 'interrupt'
            scratch = list(folder.glob('.ggdownload-*.part'))
            if (process.returncode != expected or events != (EXPECTED[:2] if before else EXPECTED)
                    or len(scratch) != int(before)
                    or content != (b'old catalog' if before else b'a' * 524288)):
                raise ValueError(f'{phase} unexpected exit, file contents or events: {process.returncode}, {events}')
            if before and 'Could not commit file' not in log.read_text(encoding='utf-8', errors='replace'):
                raise ValueError('No witness of the blocked commit')
            if (scratch[0] if before else folder / 'quarantined.bin').read_bytes() != b'a' * 524288:
                raise ValueError('Scratch data changed')
            result[phase] = dict(exit=process.returncode, sha256=hashlib.sha256(content).hexdigest(),
                                 parts=len(scratch), events=events)
    finally:
        if server.poll() is None:
            server.terminate()
        server.wait(timeout=15)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tools', type=Path, help='GGNetwork Tests~/TransportAcceptance directory')
    parser.add_argument('unity', type=Path)
    parser.add_argument('archive', type=Path)
    parser.add_argument('out', type=Path)
    args = parser.parse_args()
    tools, output = args.tools.resolve(), args.out.resolve()
    output.mkdir(parents=True)
    source = output / 'fixture'
    source.mkdir()
    shutil.copyfile(Path(__file__).with_name('TransportAcceptance.cs'), source / 'TransportAcceptance.cs')
    for name in ('build.py', 'TransportAcceptanceEditor.cs'):
        shutil.copyfile(tools / name, source / name)
    subprocess.run([sys.executable, '-B', source / 'build.py', args.unity.resolve(),
                    output / 'build', args.archive.resolve()], check=True)
    build = output / 'build/clean'
    data = json.loads((build / 'receipt.json').read_bytes())
    data['trials'] = [exercise(build / 'player/TransportAcceptance.exe', tools, output / str(i))
                      for i in range(1, 4)]
    (output / 'result.json').write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')
    print('Three interruption and restart pairs passed')


if __name__ == '__main__':
    main()
