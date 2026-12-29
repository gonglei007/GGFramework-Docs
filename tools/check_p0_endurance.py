"""Offline invariants for the two separate P0 endurance series. No input or release sign-off."""
import json
import re
from datetime import datetime

from check_first_wave import EVIDENCE, require


def sha(digest):
    require(re.fullmatch("[0-9a-fA-F]{64}", digest), "Expected SHA-256")


def when(value):
    stamp = datetime.fromisoformat(value)
    require(stamp.tzinfo is not None, "Missing UTC offset")
    return stamp


def check_exchange(item):
    elapsed, gap = item["asyncMs"]
    require(0 <= gap <= elapsed <= 30000, "Async sample budget")
    require([r[0] for r in item["auth"]] == [200, 401, 401, 200, 200, 200], "Login status sequence")
    for row in item["auth"]:
        _, start, dispatched, accept, first, line, headers, body, write, sent, end, poll = row
        require(0 <= start <= dispatched <= end and 0 <= poll and
                0 <= accept <= first <= line <= headers <= body <= write <= sent,
                "Login timing order")


def overlap(row, job):
    start = max(when(row["start"]), when(job["begin"]))
    end = min(when(row["finish"]), when(job["end"]))
    return max(0, int((end - start).total_seconds() * 1000))


def check_series(series, revision, baseline, android=False):
    rows = series["rounds"]
    require(len(rows) == 10, "Need ten consecutive Editor runs")
    last = None
    for index, row in enumerate(rows, 1):
        require(row["revision"] == revision and row["baseline"] == baseline, "Mixed source revisions")
        require(row["i"] == index and row["exit"] == 0 and row["checks"] == row["expected"] == 272
                and row["timings"] == 23 and row["lockStable"], "Incomplete regression")
        for key in ("log", "report"):
            sha(row[key])
        start, end = when(row["start"]), when(row["finish"])
        require(start < end and (last is None or last <= start), "Unexpected overlapping Editor runs")
        last = end
        t = row["timing"]
        require(0 < t["hot"] <= 600000 and 0 < t["total"] - t["hot"] <= 200001
                and 0 <= max(t["coreGap"], t["hotGap"]) <= t["gap"], "Invalid smoke timings")
        admission = row["admission"]
        require([a["consecutive"] for a in admission] == [1, 2] and
                all(a["batch"] <= int(android) and a["freeCommitGiB"] >= (5 if android else 9)
                    and a["queue"] <= 5 and when(a["utc"]) <= start for a in admission), "Missing admission")
        require(row["memory"]["samples"] > 0, "Missing host samples")
        if android:
            check_exchange(row)
            expected = [[b["i"], overlap(row, b)] for b in series["builds"] if overlap(row, b) > 0]
            require(expected and row["overlap"] == expected, "No verified overlap with an APK build")
        else:
            require(len(row["counts"]) == 3 and min(row["counts"]) > 0, "Missing assembly compilation")


def check(data, wave):
    base, revision = data["baseline"], data["revision"]
    require(data["pending"] == ["authorization", "signatures", "physicalInput", "device"], "Unsigned evidence only")
    require(base == wave["integration"] and data["archives"] ==
            {name: pkg["sha256"] for name, pkg in wave["packages"].items()}, "Baseline packages changed")
    require(data["rawLock"] == data["assembly"]["trackedLock"] == wave["merged"]["rounds"]["D"]["lock"]
            and data["lock"] == wave["merged"]["rounds"]["D"]["canonicalLock"], "Lock changed")
    first = data["firstAttempt"]
    require(first["desktop"]["commit"] == base and first["step"] == "player-smoke" and first["exit"] == 1
            and not first["timeout"] and first["assertion"] is None, "Keep the first failure")
    remote = data["releaseCI"]
    for profile in ("main", "fallback"):
        require(remote[profile]["commit"] == revision and remote[profile]["tests"] == data[profile]["tests"],
                "Remote and local profiles differ")
    expected = set("results coroutine-results performance audio candidate delivery import leases lifecycle "
                   "middleware motion pursuit rename scopes settlement".split())
    require(set(remote["reports"]) == {name + ".json" for name in expected}, "Missing remote evidence")
    for value in remote["reports"].values():
        sha(value)
    compiler = remote["compiler"]
    require(compiler["withinLimit"] and 0 < compiler["peak"] <= compiler["limit"] == 3
            and compiler["jobs"] > 0, "Remote build thread cap")
    for key in ("ci", "control", "releaseCI"):
        group = data[key]
        apk = group["android"]
        require(apk["commit"] == group["main"]["commit"] == group["fallback"]["commit"] and
                apk["abi"] == "arm64-v8a" and apk["backend"] == "IL2CPP" and apk["device"] == "NotRun",
                "Incorrect CI evidence")
        sha(apk["apk"])
    require(data["ci"]["main"]["commit"] == base, "Wrong CI revision")
    for group in (data["ci"], data["control"], data):
        for label, stages, startup in (("main", 11, 136), ("fallback", 6, 130)):
            result = group[label]
            totals = result["tests"]
            sha(result["sha256"])
            require(len(totals) == stages and totals["player-startup"] == totals["editor-startup"] == [startup]
                    and totals["player-smoke"] == [271] and totals["editor-smoke"] == [272], "Demo profile")
            if group is data:
                require(result["commit"] == revision, "Wrong regression source")
        sha(group["performance"])
    require(data["main"]["tests"]["core-editmode"] == [338, 2, 2, 2, 2, 2], "Editor test count")
    for mode in ("editor", "player"):
        item = data["recovery"][mode]
        require(item["flow"] == [200, 200, 401, 200, 200] and item["ms"][0] <= 30000 and
                item["ms"][1] <= 15000, "Recovery guard")
        for profile in ("desktop", "fallback"):
            check_exchange(data["protected"][profile][mode])
    replay = data["failure"]["replays"]
    require(data["failure"]["noFirstByteMs"] >= 10000 and len(replay) == 3 and
            len({r["sha"] for r in replay}) == 1 and all(r["exit"] == 0 and r["assertions"] == 136 for r in replay),
            "Original failing Player replay")
    assembly = data["assembly"]
    require(assembly["cold"]["revision"] == base and assembly["cold"]["exit"] == 0 and
            assembly["builds"] >= sum(sum(r["counts"]) for r in assembly["rounds"])
            and len(assembly["dlls"]) == 3 and assembly["minLaunchMiB"] >= 2048, "Cold start or compilation")
    check_series(assembly, base, base)
    for i, job in enumerate(data["paired"]["builds"], 1):
        compiler = job["compiler"]
        require(job["i"] == i and job["ok"] and job["revision"] == revision and job["device"] == "NotRun",
                "Wrong APK provenance")
        require(compiler["withinLimit"] and compiler["jobs"] > 0 and compiler["traces"] and
                0 < compiler["peak"] <= compiler["limit"] == 2, "ARM64 compiler peak")
        for digest in [job["apk"], job["report"], *compiler["traces"]]:
            sha(digest)
    check_series(data["paired"], revision, base, android=True)


if __name__ == "__main__":
    def load(file):
        return json.loads((EVIDENCE / file).read_text(encoding="utf-8"))
    check(load("p0-endurance.json"), load("wave-rehearsal.json"))
    print("Verified 2 x 10 runs. Physical input, device checks, rights and signatures remain pending.")
