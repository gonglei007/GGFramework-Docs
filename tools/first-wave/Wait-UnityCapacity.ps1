#Requires -Version 7.2
# Optional preflight for a shared Windows workstation. Never stops a process or retries a stage.
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$Log,
    [Parameter(Mandatory)][ValidatePattern('^[A-Za-z]$')][string]$Drive,
    [ValidateRange(1,120)][int]$Minutes=90,
    [ValidateRange(0,1024)][int]$MinFreeCommitGiB=9,
    [ValidateRange(0,100)][int]$MaxQueue=5,
    [ValidateRange(0,1)][int]$MaxBatch=0,
    [ValidateRange(1,10)][int]$Samples=3,
    [switch]$ExcludeRunner,
    [switch]$RequireIdleEditor,
    [string]$StopFile,
    [string]$AndroidLoadRoot
)
$ErrorActionPreference='Stop'
if (Test-Path -LiteralPath $Log) {throw 'Choose a fresh sample log'}
$limit=[DateTimeOffset]::UtcNow.AddMinutes($Minutes)
# Require a real native build from the paired runner. A generic Unity batch
# process or a compiler belonging to a different checkout is not sufficient.
function Test-AndroidNative($Editors) {
    if ($Editors.Count -ne 1 -or $Editors[0].CommandLine -notmatch 'GGFramework\.Demo\.Editor\.AndroidRegressionBuild\.Build(?:\s|$)' -or
        $Editors[0].CommandLine -notmatch '[/\\]gg-a-[0-9a-f]{10}[/\\]unity_project') {return $false}
    $root=[IO.Path]::GetFullPath($AndroidLoadRoot).Replace('\','/').TrimEnd('/')
    $pattern='(?:^|\s)"?-logFile"?\s+"?'+[regex]::Escape($root)+'/load([1-9][0-9]*)/private/android\.log"?(?:\s|$)'
    if ($Editors[0].CommandLine.Replace('\','/') -notmatch $pattern) {return $false}
    $load=[int]$Matches[1]
    $id=$Editors[0].ProcessId
    $parents=@{}
    $compilers=@()
    foreach ($p in Get-CimInstance Win32_Process -Property Name,ProcessId,ParentProcessId) {
        $parents[$p.ProcessId]=$p.ParentProcessId
        if ($p.Name -in 'clang++.exe','clang.exe') {$compilers+=$p.ProcessId}
    }
    foreach ($child in $compilers) {
        for ($i=0;$i -lt 12 -and $parents.ContainsKey($child);$i++) {
            $child=$parents[$child]
            if ($child -eq $id) {return $load}
        }
    }
    return $false
}

$lastLoad=0
$clean=0
do {
    if (($StopFile -and (Test-Path -LiteralPath $StopFile)) -or (Test-Path -LiteralPath (Join-Path (Split-Path -Parent ([IO.Path]::GetFullPath($Log))) 'stop'))) {
        throw 'Series stopped before admission'
    }
    try {
        $editors=@(Get-CimInstance Win32_Process -Property CommandLine,ProcessId -Filter "Name='Unity.exe'" | Where-Object {
            $RequireIdleEditor -or !$_.CommandLine -or ($_.CommandLine -match '(?:^|\s)-batchmode(?:\s|$)' -and
                $_.CommandLine -notmatch '(?:^|\s)-adb2-worker-id')
        })
        # Resolve compiler ancestry before sampling the volatile capacity counters.
        $load=if ($AndroidLoadRoot) {[int](Test-AndroidNative $editors)} else {0}
        $disk=@(Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk |
            Where-Object {($_.Name -split ' ') -contains ($Drive+':')})
        $memory=Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory
    } catch [Microsoft.Management.Infrastructure.CimException], [System.OutOfMemoryException] {
        # On a depleted host even a CIM query can fail. Never use stale counters
        # or carry an earlier clean sample across a missing observation.
        $clean=0
        $lastLoad=0
        [ordered]@{utc=[DateTimeOffset]::UtcNow.ToString('o');batch=$null;queue=$null
            busy=$null;load=0;native=$false;freeCommitMiB=$null;freeCommitGiB=$null
            consecutive=0;sampleError=$_.Exception.GetType().Name} |
            ConvertTo-Json -Compress | Add-Content -LiteralPath $Log
        Start-Sleep -Seconds 12
        continue
    }
    if ($disk.Count -ne 1) {throw 'Cannot identify physical disk for the requested drive'}
    if (!$memory.CommitLimit -or !$memory.CommittedBytes) {throw 'Missing Windows commit counters'}
    $free=([long]$memory.CommitLimit - [long]$memory.CommittedBytes) / 1GB
    if ($lastLoad -ne $load) {$clean=0}
    $lastLoad=$load
    $native=$load -gt 0
    # Unity may disappear between the stages of another Actions job.
    $busy=$ExcludeRunner -and [bool](Get-Process -Name 'Runner.Worker' -ErrorAction SilentlyContinue)
    $queue=$disk[0].CurrentDiskQueueLength
    if (!$busy -and (!$AndroidLoadRoot -or $native) -and $editors.Count -le $MaxBatch -and $free -ge $MinFreeCommitGiB -and $queue -le $MaxQueue) {$clean++}
    else {$clean=0}
    [ordered]@{utc=[DateTimeOffset]::UtcNow.ToString('o');batch=$editors.Count;includeInteractive=[bool]$RequireIdleEditor;queue=$queue
        busy=$busy;load=$load;native=$native;freeCommitMiB=[math]::Floor($free*1024)
        freeCommitGiB=[math]::Round($free,2);consecutive=$clean} |
        ConvertTo-Json -Compress | Add-Content -LiteralPath $Log
    if ($clean -ge $Samples) {return}
    Start-Sleep -Seconds 12
} while ([DateTimeOffset]::UtcNow -lt $limit)
throw 'Capacity check expired before starting the suite. No test was run.'
