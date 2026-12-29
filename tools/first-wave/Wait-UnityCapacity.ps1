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
    [ValidateRange(1,10)][int]$Samples=3
)
$ErrorActionPreference='Stop'
if (Test-Path -LiteralPath $Log) {throw 'Choose a fresh sample log'}
$limit=[DateTimeOffset]::UtcNow.AddMinutes($Minutes)
$clean=0
do {
    $editors=@(Get-CimInstance Win32_Process -Filter "Name='Unity.exe'" | Where-Object {
        !$_.CommandLine -or ($_.CommandLine -match '(?:^|\s)-batchmode(?:\s|$)' -and
            $_.CommandLine -notmatch '(?:^|\s)-adb2-worker-id')
    })
    $disk=@(Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk |
        Where-Object {($_.Name -split ' ') -contains ($Drive+':')})
    if ($disk.Count -ne 1) {throw 'Cannot identify physical disk for the requested drive'}
    $free=(Get-CimInstance Win32_OperatingSystem).FreeVirtualMemory / 1MB
    $queue=$disk[0].CurrentDiskQueueLength
    if ($editors.Count -le $MaxBatch -and $free -ge $MinFreeCommitGiB -and $queue -le $MaxQueue) {$clean++}
    else {$clean=0}
    [ordered]@{utc=[DateTimeOffset]::UtcNow.ToString('o');batch=$editors.Count;queue=$queue
        freeCommitGiB=[math]::Round($free,2);consecutive=$clean} |
        ConvertTo-Json -Compress | Add-Content -LiteralPath $Log
    if ($clean -ge $Samples) {return}
    Start-Sleep -Seconds 12
} while ([DateTimeOffset]::UtcNow -lt $limit)
throw 'Capacity check expired before starting the suite. No test was run.'
