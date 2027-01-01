"""Reduce the private paired-run logs to a shareable, revision-checked summary."""
import argparse
from datetime import datetime
from hashlib import sha256
import json
from pathlib import Path
import re


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read(path):
    return path.read_text(encoding="utf-8-sig", errors="replace")


def rows(path):
    return [json.loads(line) for line in read(path).splitlines() if line]


def digest(path):
    with path.open("rb") as stream:
        result = sha256()
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            result.update(block)
        return result.hexdigest()


def smoke(log):
    frames = dict(re.findall(r"^\[SmokeTiming\] phase=(\S+) .*? gapMs=(\d+)", log, re.M))
    require(len(frames) == 23 and "phase=complete next=success" in log, "incomplete timeline")
    keys = re.findall(r"^\[FixtureTiming\] keyReadyMs=(\d+) resumedMs=(\d+) offThread=True onCaller=True", log, re.M)
    require(len(keys) == 1, "unverified background work or return thread")
    replies = re.findall(r"^\[LoopbackHttp\] port=(\d+) protected-login round=(\d+) .*?status=(\d+)", log, re.M)
    require([int(n) for _, n, _ in replies] == list(range(1, 7)), "missing or duplicate login")
    require([int(s) for _, _, s in replies] == [200, 401, 401, 200, 200, 200], "login outcome")
    first = []
    for port, _, _ in replies:
        hits = re.findall(r"^\[LoopbackHttp\] port=" + port + r" login accept=(\d+) first=(\d+) .*?requests=1 error=none$", log, re.M)
        require(len(hits) == 1, "login dispatch count")
        first.append(int(hits[0][1]) - int(hits[0][0]))
    ticks = re.findall(r"^\[CoreFrame\] firstMs=(\d+) secondMs=(\d+)$", log, re.M)
    stress = re.findall(r"^\[CoreFrame\] stressMs=(\d+) nextMs=(\d+)$", log, re.M)
    callbacks = re.findall(r"^\[AsyncTiming\] elapsed=[\d.]+s gap=([\d.]+)s background=1 coroutine=1$", log, re.M)
    require(len(ticks) == len(stress) == len(callbacks) == 1, "core frame or callback evidence")
    return dict(firstMs=int(ticks[0][0]), secondMs=int(ticks[0][1]),
                stressMs=int(stress[0][0]), nextMs=int(stress[0][1]),
                asyncMs=round(float(callbacks[0]) * 1000), maxGapMs=max(map(int, frames.values())), coreMs=int(frames["core"]),
                hotMs=int(frames["hot-update"]), keyMs=int(keys[0][0]), resumeMs=int(keys[0][1]),
                loginFirstMs=first)


def admitted(pair):
    """Require unrounded evidence from two clean observations of the same build."""
    return (len(pair) == 2 and [a["consecutive"] for a in pair] == [1, 2]
            and pair[0]["load"] == pair[1]["load"] > 0
            and all(a["native"] and not a.get("sampleError") and a["busy"] is False
                    and a["batch"] == 1 and 0 <= a["queue"] <= 5
                    and (a.get("freeCommitMiB") or 0) >= 8192 for a in pair))


def collect(root, revision):
    require(re.fullmatch("[a-f0-9]{40}", revision), "expected full SHA")
    builds, rounds = [], []
    public = root / "full/public"
    profiles = {}
    for filename, count in (("results", 11), ("coroutine-results", 6)):
        report = json.loads(read(public / (filename + ".json")))
        require(report["commit"] == revision and len(report["stages"]) == count, "profile mismatch")
        require(all(not r["exitCode"] for r in report["stages"]), "failed stage")
        profiles[filename] = {r["name"]: [x.get("passedAssertions", x.get("passed")) for x in r["reports"]]
                              for r in report["stages"]}
    smoke_report = json.loads(read(public / "results.json"))
    baseline = next(s for s in smoke_report["stages"] if s["name"] == "editor-smoke")["reports"][0]
    expected = set(baseline["assertions"])
    require(len(expected) == len(baseline["assertions"]) == baseline["passedAssertions"] >= 272, "invalid smoke reference")
    for row in rows(root / "builds/endload.jsonl"):
        folder = root / "builds" / ("load" + str(row["i"]))
        report = json.loads(read(folder / "public/android.json"))
        trace = json.loads(read(folder / "private/compiler.json"))
        require(row["ok"] and report["commit"] == revision and trace["observed"] and
                trace["withinLimit"] and 0 < trace["peak"] <= trace["limit"] <= 2, "Android load")
        build = report["build"]
        require(build["abi"] == "arm64-v8a" and build["backend"] == "IL2CPP" and
                digest(folder / "private/Showcase.apk") == build["apkSha256"], "APK mismatch")
        builds.append(dict(**row, jobs=trace["jobs"], peak=trace["peak"], apk=build["apkSha256"]))
    samples = rows(root / "memory.jsonl")
    require(not any("sampleError" in m for m in samples), "incomplete machine sampling")
    paired = root / "paired"
    runs = rows(paired / "runs.jsonl")
    require([r["i"] for r in runs] == list(range(1, 11)), "ten rounds required")
    dt = datetime.fromisoformat
    for r in runs:
        i = str(r["i"])
        report_lines = read(paired / (i + ".txt")).splitlines()
        passed = [line for line in report_lines if line.startswith("PASS: ")]
        require(report_lines[:1] == ["SUCCESS"] and len(passed) == len(expected) and set(passed) == expected,
                "smoke assertions differ in round " + i)
        require(r["revision"] == revision and r["exit"] == 0 and r["checks"] == r["expected"] == len(expected)
                and r["timings"] == 23 and r["lockStable"], "bad round " + i)
        admission = rows(paired / ("admit" + i + ".jsonl"))[-2:]
        require(admitted(admission), "invalid admission " + i)
        start, finish = dt(r["start"]), dt(r["finish"])
        overlap = [b["i"] for b in builds if max(start, dt(b["begin"])) < min(finish, dt(b["end"]))]
        require(overlap == [admission[0]["load"]] == [admission[1]["load"]], "wrong load " + i)
        span = [m for m in samples if start <= dt(m["utc"]) <= finish]
        require(overlap and span and any(m["clang"] and m["unity"] >= 2 for m in span), "no load " + i)
        low = min(span, key=lambda x: x["systemFreeMiB"])
        rounds.append(dict(**r, overlap=overlap, low=low, admission=admission,
                           peakUnity=max(m["unity"] for m in span), runnerSamples=sum(m["runners"] > 0 for m in span),
                           **smoke(read(paired / (i + ".log")))))
    return dict(revision=revision, profiles=profiles, builds=builds, rounds=rounds,
                samples=len(samples), freeMinMiB=min(m["freeMiB"] for m in samples),
                missed=sum(m["missed"] for m in samples), low=min(samples, key=lambda x: x["systemFreeMiB"]),
                limitRangeMiB=[min(m["limitMiB"] for m in samples), max(m["limitMiB"] for m in samples)])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("revision")
    parser.add_argument("output", type=Path)
    opts = parser.parse_args()
    result = collect(opts.root, opts.revision)
    with opts.output.open("x", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
        f.write("\n")
