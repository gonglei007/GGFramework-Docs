#Requires -Version 7.2
$ErrorActionPreference='Stop'
. "$PSScriptRoot/SmokeEvidence.ps1"
$revision='a'*40
$stages=@('editor-smoke')+@(1..10 | ForEach-Object {"phase-$_"})
$contract=@{repository='demo';unityVersion='test';stages=@($stages | ForEach-Object {@{name=$_}})}
$contract.stages[0].reports=@(@{required=@('check 273');minimum=148})
$report=@{repository='demo';unityVersion='test';result='Passed';commit=$revision
    stages=@($stages | ForEach-Object {@{name=$_;exitCode=0}})}
$lines=@(1..273 | ForEach-Object {"PASS: check $_"})
$report.stages[0].reports=@(@{passedAssertions=273;assertions=$lines})
$set=Get-VerifiedSmokeAssertions $contract $report $revision
if (!(Test-SmokeAssertions $set $lines)) {throw 'Rejected new contract'}
if (Test-SmokeAssertions $set ($lines[0..271]+'PASS: changed')) {throw 'Replaced assertion'}
if (Test-SmokeAssertions $set ($lines[0..271]+$lines[0])) {throw 'Duplicate assertion'}
if (Test-SmokeAssertions $set $lines[0..271]) {throw 'Missing assertion'}

function Assert-RejectedEvidence([scriptblock]$Change) {
    $copy=$report | ConvertTo-Json -Depth 12 | ConvertFrom-Json
    & $Change $copy
    try {Get-VerifiedSmokeAssertions $contract $copy $revision | Out-Null}
    catch {return}
    throw "Unexpected pass: $Change"
}
Assert-RejectedEvidence {param($r) $r.commit='b'*40}
Assert-RejectedEvidence {param($r) $r.result='Failed'}
Assert-RejectedEvidence {param($r) $r.stages[1].exitCode=1}
Assert-RejectedEvidence {param($r) $r.stages=$r.stages[0..9]}
Assert-RejectedEvidence {param($r) $r.stages[0].reports[0].assertions[272]='PASS: replaced'}
Assert-RejectedEvidence {param($r) $r.stages[0].reports[0].assertions[1]='PASS: check 1'}
Assert-RejectedEvidence {param($r) $r.stages[0].reports[0].passedAssertions=272}
'PASS'
