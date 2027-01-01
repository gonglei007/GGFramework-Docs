"""Windows machine-wide samples during one isolated endurance run. No command lines or paths."""
import argparse
import ctypes as c
from ctypes import wintypes as w
from datetime import datetime, timezone
import json
from pathlib import Path
import time


class Memory(c.Structure):
    _fields_ = [("size", w.DWORD), ("load", w.DWORD)] + [
        (name, c.c_ulonglong) for name in ("ram", "freeRam", "commit", "freeCommit",
                                          "addressSpace", "available", "extended")]


class Process(c.Structure):
    _fields_ = [("size", w.DWORD), ("usage", w.DWORD), ("pid", w.DWORD), ("heap", c.c_size_t),
                ("module", w.DWORD), ("threads", w.DWORD), ("parent", w.DWORD),
                ("priority", w.LONG), ("flags", w.DWORD), ("name", c.c_wchar * 260)]


class Performance(c.Structure):
    _fields_ = [("size", w.DWORD)] + [(key, c.c_size_t) for key in (
        "total", "limit", "peak", "physical", "available", "cache", "kernel", "paged",
        "nonpaged", "page")] + [(key, w.DWORD) for key in ("handles", "processes", "threads")]


class Counters(c.Structure):
    _fields_ = [("size", w.DWORD), ("faults", w.DWORD)] + [(key, c.c_size_t) for key in (
        "peakWS", "workingSet", "peakPaged", "paged", "peakNonpaged", "nonpaged",
        "pagefile", "peakPagefile", "private")]


def group(name, parent_is_unity):
    if name == "unity.exe":
        return "worker" if parent_is_unity else "editor"
    if name in ("clang++.exe", "clang.exe", "ld.lld.exe", "il2cpp.exe", "bee_backend.exe"):
        return "native"
    if name in ("dotnet.exe", "java.exe", "unityshadercompiler.exe", "unity.datastore.exe",
                "unitypackagemanager.exe", "unity.ilpp.runner.exe"):
        return "helpers"
    if name in ("git-remote-http.exe", "git-remote-https.exe"):
        return "gitHttp"
    if name in ("git.exe", "git-lfs.exe", "git-index-pack.exe",
                "7z.exe", "7za.exe", "tar.exe", "unzip.exe"):
        return "checkout"
    if name in ("runner.worker.exe", "runner.listener.exe", "runner.pluginhost.exe"):
        return "runner"
    if name in ("aapt2.exe", "d8.exe", "zipalign.exe", "gradle.exe"):
        return "android"
    return None


def private_bytes(kernel, api, processes):
    # Only inspect build-related processes. Keep no command lines, paths or identifiers.
    totals = dict(editor=0, worker=0, native=0, helpers=0, checkout=0, gitHttp=0, runner=0, android=0)
    missed = workers = http = 0
    kernel.OpenProcess.restype = w.HANDLE
    kernel.OpenProcess.argtypes = [w.DWORD, w.BOOL, w.DWORD]
    api.GetProcessMemoryInfo.argtypes = [w.HANDLE, c.POINTER(Counters), w.DWORD]
    for pid, (name, parent) in processes.items():
        kind = group(name, processes.get(parent, (None,))[0] == "unity.exe")
        if not kind:
            continue
        workers += kind == "worker"
        http += kind == "gitHttp"
        handle = kernel.OpenProcess(0x1000, False, pid)  # QUERY_LIMITED_INFORMATION
        if not handle:
            missed += 1
            continue
        try:
            row = Counters(size=c.sizeof(Counters))
            if api.GetProcessMemoryInfo(handle, c.byref(row), row.size):
                totals[kind] += row.private
            else:
                missed += 1
        finally:
            kernel.CloseHandle(handle)
    return dict(privateMiB={k: v >> 20 for k, v in totals.items()}, missed=missed, workers=workers, gitHttpCount=http)


def measure():
    kernel = c.WinDLL("kernel32", use_last_error=True)
    kernel.CreateToolhelp32Snapshot.restype = w.HANDLE
    kernel.CloseHandle.argtypes = [w.HANDLE]
    first, more = kernel.Process32FirstW, kernel.Process32NextW
    first.argtypes = more.argtypes = [w.HANDLE, c.POINTER(Process)]
    memory = Memory(size=c.sizeof(Memory))
    if not kernel.GlobalMemoryStatusEx(c.byref(memory)):
        raise c.WinError(c.get_last_error())
    snap = kernel.CreateToolhelp32Snapshot(2, 0)
    if snap == w.HANDLE(-1).value:
        raise c.WinError(c.get_last_error())
    api = c.WinDLL("psapi", use_last_error=True)
    perf = Performance(size=c.sizeof(Performance))
    processes = {}
    counts = dict(clang=0, unity=0, runners=0)
    try:
        proc = Process(size=c.sizeof(Process))
        ok = first(snap, c.byref(proc))
        if not ok:
            raise c.WinError(c.get_last_error())
        while ok:
            name = proc.name.lower()
            processes[proc.pid] = name, proc.parent
            counts["clang"] += name in ("clang++.exe", "clang.exe")
            counts["unity"] += name == "unity.exe"
            counts["runners"] += name == "runner.worker.exe"
            ok = more(snap, c.byref(proc))
        if c.get_last_error() != 18:  # ERROR_NO_MORE_FILES
            raise c.WinError(c.get_last_error())
    finally:
        kernel.CloseHandle(snap)
    if not api.GetPerformanceInfo(c.byref(perf), perf.size):
        raise c.WinError(c.get_last_error())
    # GetPerformanceInfo and the private counters are not one atomic snapshot.
    # Preserve the measurement interval and both endpoints on fast commit spikes.
    start = time.perf_counter()
    private = private_bytes(kernel, api, processes)
    after = Performance(size=c.sizeof(Performance))
    if not api.GetPerformanceInfo(c.byref(after), after.size):
        raise c.WinError(c.get_last_error())
    return dict(scanMs=round((time.perf_counter() - start) * 1000, 1),
                endFreeMiB=((after.limit - after.total) * after.page) >> 20,
                endLimitMiB=(after.limit * after.page) >> 20,
                kernelPagedMiB=(perf.paged * perf.page) >> 20,
                kernelNonpagedMiB=(perf.nonpaged * perf.page) >> 20,
                systemFreeMiB=((perf.limit - perf.total) * perf.page) >> 20,
                limitMiB=(perf.limit * perf.page) >> 20, **private,
                utc=datetime.now(timezone.utc).isoformat(), freeMiB=memory.freeCommit >> 20,
                usedMiB=(memory.commit - memory.freeCommit) >> 20, ramFreeMiB=memory.freeRam >> 20, **counts)


def observe():
    try:
        return measure()
    except OSError as exc:
        if getattr(exc, "winerror", None) not in (8, 14, 1455):
            raise
        # A Toolhelp snapshot can fail under commit pressure. Keep the gap explicit.
        return {"utc": datetime.now(timezone.utc).isoformat(), "sampleError": exc.winerror}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--seconds", type=int, default=10800)
    parser.add_argument("--interval-ms", type=int, default=2000,
                        help="sample private counters more often during short UPM operations")
    args = parser.parse_args()
    if not 100 <= args.interval_ms <= 60000:
        parser.error("--interval-ms must be between 100 and 60000")
    end = time.monotonic() + args.seconds
    with args.output.open("x", encoding="utf-8") as output:
        while True:
            print(json.dumps(observe(), separators=(",", ":")), file=output, flush=True)
            if args.output.with_suffix(".stop").exists() or time.monotonic() >= end:
                break
            time.sleep(args.interval_ms / 1000)
