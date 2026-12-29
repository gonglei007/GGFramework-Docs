"""Compile the actual three Player assemblies from a trusted isolated Unity build alongside smoke runs."""
import argparse
import ctypes
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import subprocess
import time


def now():
    return datetime.now(timezone.utc).isoformat()


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def free_commit_mib():
    # MEMORYSTATUSEX. ullAvailPageFile bounds how much this process can still commit.
    class Memory(ctypes.Structure):
        _fields_ = [('size', ctypes.c_uint32), ('load', ctypes.c_uint32),
                    ('total', ctypes.c_uint64), ('available', ctypes.c_uint64),
                    ('limit', ctypes.c_uint64), ('commit', ctypes.c_uint64),
                    ('virtual', ctypes.c_uint64), ('remaining', ctypes.c_uint64),
                    ('extended', ctypes.c_uint64)]
    stats = Memory()
    stats.size = ctypes.sizeof(stats)
    if not ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(stats)):
        raise ctypes.WinError()
    return stats.commit // (1024 * 1024)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project', type=Path)
    parser.add_argument('dag', type=Path, help='Trusted Unity Player Bee artifact directory')
    parser.add_argument('sdk', type=Path, help='Unity Editor Data/DotNetSdk')
    parser.add_argument('output', type=Path)
    parser.add_argument('--runs', type=Path, help='Stop after ten smoke tests or at the first failure')
    parser.add_argument('--reserve-mib', type=int, default=2048)
    args = parser.parse_args()
    root = args.output.resolve()
    root.mkdir(parents=True)
    compiler, = args.sdk.glob('sdk/*/Roslyn/bincore/csc.dll')
    cmd = [args.sdk / 'dotnet.exe', compiler, '-noconfig', '-nostdlib+']
    recipes = {}
    for short in ('Core', 'GGNetwork', 'GGUI'):
        name = 'GGFramework.' + short + '.Runtime'
        original = args.dag / (name + '.rsp')
        extra = args.dag / (name + '.rsp2')
        recipe = root / (name + '.rsp')
        response = original.read_text(encoding='utf-8-sig')
        sources = re.findall(r'^"([^"]+\.cs)"', response, re.M)
        if not sources or not all(s.startswith('Library/PackageCache/com.gonglei.ggframework.')
                                  and (args.project/s).is_file() for s in sources):
            raise ValueError('Missing imported sources for ' + short)
        for flag, target in [('out', '.dll'), ('refout', '.ref.dll')]:
            response, count = re.subn('^-' + flag + ':.*$', f'-{flag}:"{root.as_posix()}/{name}{target}"',
                                      response, flags=re.M)
            if count != 1:
                raise ValueError(flag)
        recipe.write_text(response, encoding='utf-8')
        recipes[name] = (recipe, extra)
    lock = args.project / 'Packages/packages-lock.json'
    before = digest(lock)
    records = {}
    deadline = time.monotonic() + 10800
    with (root/'compiles.jsonl').open('x', encoding='utf-8') as evidence:
        while time.monotonic() < deadline:
            if args.runs:
                if (args.runs / "stop").exists():
                    raise RuntimeError("Editor series stopped before completion")
                # PowerShell appends each record before opening the next log. Ignore an
                # unfinished final line, but reject corrupt complete records.
                path = args.runs / "runs.jsonl"
                lines = path.read_text(encoding="utf-8-sig").splitlines(True) if path.exists() else []
                completed = [json.loads(line) for line in lines if line.endswith("\n")]
                if any(r["exit"] or not r["lockStable"] or r["checks"] != r["expected"] for r in completed):
                    raise RuntimeError("Editor series failed")
                if len(completed) >= 10:
                    break
                if not (args.runs / f"{len(completed) + 1}.log").exists():
                    time.sleep(1)
                    continue
            for name, (recipe, extra) in recipes.items():
                wait_start = time.monotonic()
                while (free := free_commit_mib()) < args.reserve_mib:
                    if time.monotonic() >= deadline:
                        raise TimeoutError('Insufficient commit headroom')
                    time.sleep(1)
                wait_ms = round(1000 * (time.monotonic() - wait_start))
                start = now()
                with (root/'compiler.log').open('ab') as log:
                    subprocess.run([*cmd, '@'+str(recipe), '@'+str(extra.resolve())], cwd=args.project,
                                   stdout=log, stderr=subprocess.STDOUT, check=True, timeout=150,
                                   creationflags=subprocess.CREATE_NO_WINDOW)
                end = now()
                dll = root / (name + '.dll')
                value = digest(dll)
                if value != records.setdefault(name, value) or digest(lock) != before:
                    raise ValueError('Build or dependency drift')
                row = dict(name=name, begin=start, end=end, sha256=value, freeMiB=free, waitMs=wait_ms)
                print(json.dumps(row), file=evidence, flush=True)
            if not args.runs:
                break
            time.sleep(2)
        else:
            raise TimeoutError('Endurance did not finish')
    print(records)


if __name__ == '__main__':
    main()
