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
    return None


def private_bytes(kernel, api, processes):
    # Only inspect build-related processes. Keep no command lines, paths or identifiers.
    totals = dict(editor=0, worker=0, native=0, helpers=0)
    missed = workers = 0
    kernel.OpenProcess.restype = w.HANDLE
    kernel.OpenProcess.argtypes = [w.DWORD, w.BOOL, w.DWORD]
    api.GetProcessMemoryInfo.argtypes = [w.HANDLE, c.POINTER(Counters), w.DWORD]
    for pid, (name, parent) in processes.items():
        kind = group(name, processes.get(parent, (None,))[0] == "unity.exe")
        if not kind:
            continue
        workers += kind == "worker"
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
    return dict(privateMiB={k: v >> 20 for k, v in totals.items()}, missed=missed, workers=workers)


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
    return dict(systemFreeMiB=((perf.limit - perf.total) * perf.page) >> 20,
                limitMiB=(perf.limit * perf.page) >> 20, **private_bytes(kernel, api, processes),
                utc=datetime.now(timezone.utc).isoformat(), freeMiB=memory.freeCommit >> 20,
                usedMiB=(memory.commit - memory.freeCommit) >> 20, ramFreeMiB=memory.freeRam >> 20, **counts)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--seconds", type=int, default=10800)
    args = parser.parse_args()
    end = time.monotonic() + args.seconds
    with args.output.open("x", encoding="utf-8") as output:
        while True:
            print(json.dumps(measure(), separators=(",", ":")), file=output, flush=True)
            if args.output.with_suffix(".stop").exists() or time.monotonic() >= end:
                break
            time.sleep(2)
