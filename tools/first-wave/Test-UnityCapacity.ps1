#Requires -Version 7.2
# Exercise the admission script with synthetic process trees and no real delays.
$ErrorActionPreference='Stop'
$log=Join-Path ([IO.Path]::GetTempPath()) ("wave-capacity-"+[guid]::NewGuid().ToString("N")+".jsonl")
$loadRoot=Join-Path ([IO.Path]::GetTempPath()) 'test load'
$script:step=0
function Start-Sleep($Seconds) {
    if (++$script:step -gt 12) {throw 'Capacity was never granted'}
}
function Get-Process($Name) {
    if ($Name -ne 'Runner.Worker') {throw 'Unexpected process query'}
    if ($script:step -eq 8) {return [pscustomobject]@{Id=50}}
}
function Get-CimInstance($ClassName,$Filter,$Property) {
    if ($ClassName -eq 'Win32_PerfFormattedData_PerfOS_Memory') {
        $used=if ($script:step -eq 4) {40GB+1MB} else {40GB}
        return [pscustomobject]@{CommitLimit=48GB;CommittedBytes=$used}
    }
    if ($ClassName -eq 'Win32_PerfFormattedData_PerfDisk_PhysicalDisk') {
        return [pscustomobject]@{Name='1 D:';CurrentDiskQueueLength=0}
    }
    if ($Filter -and $RequireIdleEditor) {
        if ([int]$script:step -eq 0) {[pscustomobject]@{CommandLine='Unity.exe -projectPath Other';ProcessId=6}}
        return
    }
    if ($Filter) {
        if ($script:step -eq 10) {throw [Microsoft.Management.Infrastructure.CimException]::new('low memory')}
        $line='Unity.exe -batchmode -projectPath "D:/gg-a-1234567890/unity_project"'
        $path=if ($script:step -eq 5) { $loadRoot+'-other' } else {$loadRoot}
        $number=if ($script:step -eq 6) {1} else {2}
        $line+=' -logFile "'+$path+'/load'+$number+'/private/android.log"'
        if ([int]$script:step -ne 0) {$line+=' -executeMethod GGFramework.Demo.Editor.AndroidRegressionBuild.Build'}
        [pscustomobject]@{CommandLine=$line;ProcessId=3}
        return
    }
    $parent=if ($script:step -eq 1) {9} elseif ($script:step -eq 2) {5} else {3}
    [pscustomobject]@{Name='bee_backend.exe';ProcessId=4;ParentProcessId=$parent}
    [pscustomobject]@{Name='clang++.exe';ProcessId=5;ParentProcessId=4}
}
try {
    & "$PSScriptRoot/Wait-UnityCapacity.ps1" -Log $log -Drive D -MaxBatch 1 -MinFreeCommitGiB 8 -ExcludeRunner -Samples 2 -AndroidLoadRoot $loadRoot
    $rows=@(Get-Content -LiteralPath $log | ConvertFrom-Json)
    if (($rows.consecutive -join ',') -ne '0,0,0,1,0,0,1,1,0,1,0,1,2') {throw 'Admission did not reset'}
    if (($rows.native -join ',') -ne 'False,False,False,True,True,False,True,True,True,True,False,True,True') {throw 'Wrong build ancestry'}
    if ($rows[4].freeCommitGiB -ne 8 -or $rows[4].freeCommitMiB -ne 8191 -or $rows[4].consecutive) {
        throw 'Rounded display must never admit less than 8 GiB'
    }
    if ($rows[10].sampleError -ne 'CimException' -or $null -ne $rows[10].freeCommitMiB) {
        throw 'CIM failure must discard the sample'
    }

    $script:step=0
    $second=$log+'.idle'
    try {
        & "$PSScriptRoot/Wait-UnityCapacity.ps1" -Log $second -Drive D -RequireIdleEditor -MinFreeCommitGiB 8 -Samples 2
        $test=@(Get-Content $second | ConvertFrom-Json)
        if (($test.consecutive -join ',') -ne '0,1,2') {throw 'Interactive editor was not excluded'}
    } finally {
        if (Test-Path $second) {Remove-Item -LiteralPath $second}
    }
    'PASS'
} finally {
    if (Test-Path -LiteralPath $log) {Remove-Item -LiteralPath $log}
}
