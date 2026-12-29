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
    counts = dict(clang=0, unity=0, runners=0)
    try:
        proc = Process(size=c.sizeof(Process))
        ok = first(snap, c.byref(proc))
        if not ok:
            raise c.WinError(c.get_last_error())
        while ok:
            name = proc.name.lower()
            counts["clang"] += name in ("clang++.exe", "clang.exe")
            counts["unity"] += name == "unity.exe"
            counts["runners"] += name == "runner.worker.exe"
            ok = more(snap, c.byref(proc))
        if c.get_last_error() != 18:  # ERROR_NO_MORE_FILES
            raise c.WinError(c.get_last_error())
    finally:
        kernel.CloseHandle(snap)
    return dict(utc=datetime.now(timezone.utc).isoformat(), freeMiB=memory.freeCommit >> 20,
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
