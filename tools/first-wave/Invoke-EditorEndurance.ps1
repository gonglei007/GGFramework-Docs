#Requires -Version 7.2
# Run against a dedicated imported Demo checkout with bundles already built.
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$RepositoryRoot,
    [Parameter(Mandatory)][string]$OutputRoot,
    [string]$UnityEditor=$env:GGFRAMEWORK_UNITY_EDITOR,
    [ValidateRange(1,100)][int]$Rounds=10,
    [switch]$CheckCapacity,
    [switch]$PairedLoad,
    [string]$AndroidLoadRoot,
    [string]$DesktopReport,
    [ValidatePattern('^[a-f0-9]{40}$')][string]$Baseline
)
$ErrorActionPreference='Stop'
$repo=(Resolve-Path -LiteralPath $RepositoryRoot).Path
$project=Join-Path $repo 'unity_project'
$revision=git -C $repo rev-parse HEAD
if ($DesktopReport) {
    if ($Baseline) {throw 'Choose either a historical baseline or a matching desktop report'}
    . "$PSScriptRoot/SmokeEvidence.ps1"
    $json=git -C $repo show "${revision}:ci/unity-regression.json"
    if ($LASTEXITCODE) {throw 'Cannot read committed smoke contract'}
    $contract=($json -join [Environment]::NewLine) | ConvertFrom-Json
    $report=Get-Content -Raw -LiteralPath $DesktopReport | ConvertFrom-Json
    $assertions=Get-VerifiedSmokeAssertions $contract $report $revision
    $expectedChecks=$assertions.Count
    $Baseline=$revision
} else {
    $history=Get-Content -Raw -LiteralPath "$PSScriptRoot/../../roadmap/evidence/wave-rehearsal.json" | ConvertFrom-Json
    if (!$Baseline) {$Baseline=$revision}
    if ($Baseline -ne $revision) {
        git -C $repo merge-base --is-ancestor $Baseline $revision
        if ($LASTEXITCODE) {throw 'Expected an ancestor smoke baseline'}
        # The startup tests may evolve independently. Compare the full editor-smoke
        # contract (including every required assertion), plus the project identity.
        function Get-SmokeContract([string]$Ref) {
            $json=git -C $repo show "${Ref}:ci/unity-regression.json"
            if ($LASTEXITCODE) {throw "Cannot read contract at $Ref"}
            $contract=($json -join [Environment]::NewLine) | ConvertFrom-Json
            $smoke=@($contract.stages | Where-Object name -eq 'editor-smoke')
            if ($smoke.Count -ne 1) {throw 'Expected one editor-smoke stage'}
            $contract.stages=$smoke
            $contract | ConvertTo-Json -Depth 32 -Compress
        }
        if ((Get-SmokeContract $Baseline) -cne (Get-SmokeContract $revision)) {
            throw 'Editor smoke contract differs from baseline'
        }
    }
    $series=@($history,$history.merged) | Where-Object { $_.revision -eq $Baseline }
    if (!$series) {throw "No verified smoke baseline for $revision"}
    $expectedChecks=$series.stages.'editor-smoke'[0]
}
$logs=[IO.Path]::GetFullPath($OutputRoot)
if (Test-Path -LiteralPath $logs) {throw 'Choose a new output directory'}
if (!(Test-Path -LiteralPath "$project/Assets/StreamingAssets/ShowcaseBundles/manifest.json")) {
    throw 'Build the sample bundles first'
}
$lock=Join-Path $project 'Packages/packages-lock.json'
$expected=(Get-FileHash -LiteralPath $lock).Hash
$editorDir=(Get-Item -LiteralPath $UnityEditor).DirectoryName+[IO.Path]::DirectorySeparatorChar
$projectPattern='(?:^|\s)"?-projectPath"?\s+"?'+[regex]::Escape($project.Replace('\','/'))+'/?\"?(?:\s|$)'
$servicePattern='(?:^|\s)"?--uds-log-file"?\s+"?'+[regex]::Escape($project.Replace('\','/')+'/Logs/UDS-Service.log')+'\"?(?:\s|$)'
. "$repo/tools/ci/RegressionProcess.ps1"
New-Item -ItemType Directory -Path $logs | Out-Null
$pending=[Collections.Generic.List[object]]::new()

function Get-ProjectProcesses {
    foreach ($item in Get-CimInstance Win32_Process -Filter "Name='Unity.exe' OR Name='Unity.DataStore.exe'") {
        if (!$item.CommandLine) {continue}
        $line=$item.CommandLine.Replace('\','/')
        if ($line -match $projectPattern -or $line -match $servicePattern -or
            $line.Contains($project.Replace('\','/')+'/',[StringComparison]::OrdinalIgnoreCase)) {
            $process=Get-Process -Id $item.ProcessId -ErrorAction SilentlyContinue
            if ($process -and !$process.HasExited) {$process}
        }
    }
}

function Wait-ProjectRelease {
    $timer=[Diagnostics.Stopwatch]::StartNew()
    do {
        $owners=@(Get-ProjectProcesses)
        if (!$owners.Count) {return}
        if ($timer.Elapsed.TotalSeconds -ge 90) {throw "Project still held by $($owners.Id -join ',')"}
        Start-Sleep -Seconds 1
    } while ($true)
}

function Update-CompilerClients {
    foreach ($entry in $pending.ToArray()) {
        if (!$entry.process.HasExited) {continue}
        [ordered]@{round=$entry.round;observedExitUtc=[DateTimeOffset]::UtcNow.ToString('o')} |
            ConvertTo-Json -Compress | Add-Content -LiteralPath "$logs/clients.jsonl"
        $pending.Remove($entry) | Out-Null
    }
}

for ($i=1;$i -le $Rounds;$i++) {
    Wait-ProjectRelease
    Update-CompilerClients
    if ($PairedLoad) {
        if (!$AndroidLoadRoot) {throw 'Specify the independent Android load output directory'}
        # One other batch editor is expected. Record admission separately from timed tests.
        & "$PSScriptRoot/Wait-UnityCapacity.ps1" -Log "$logs/admit$i.jsonl" -Drive $project.Substring(0,1) `
            -MaxBatch 1 -MinFreeCommitGiB 8 -Samples 2 -Minutes 90 -ExcludeRunner -AndroidLoadRoot $AndroidLoadRoot
    } elseif ($CheckCapacity) {
        & "$PSScriptRoot/Wait-UnityCapacity.ps1" -Log "$logs/admit$i.jsonl" -Drive $project.Substring(0,1) -Samples 2 -Minutes 90
    }
    $file="$logs/$i.log"
    $start=[DateTimeOffset]::UtcNow
    $arguments=@('-batchmode','-job-worker-count','2','-projectPath',('"{0}"' -f $project),
        '-logFile',('"{0}"' -f $file),'-executeMethod','GGFramework.Demo.Editor.ShowcaseTools.RunSmokeTests')
    $proc=Start-RegressionProcess -Executable $UnityEditor -Arguments $arguments -DemoEditor $true
    if (!$proc.WaitForExit(1200000)) {throw "Editor timeout PID $($proc.Id). Check it before reusing this host."}
    $finish=[DateTimeOffset]::UtcNow
    $source=Join-Path $project 'Logs/showcase-smoke-results.txt'
    $checks=0
    $success=$false
    if ((Test-Path -LiteralPath $source) -and (Get-Item -LiteralPath $source).LastWriteTimeUtc -ge $start.UtcDateTime) {
        Copy-Item -LiteralPath $source -Destination "$logs/$i.txt"
        $lines=@(Select-String -LiteralPath $source -Pattern '^PASS: ' -CaseSensitive | ForEach-Object {$_.Line})
        $checks=$lines.Count
        $success=(Get-Content -LiteralPath $source -First 1) -eq 'SUCCESS'
        if ($DesktopReport -and !(Test-SmokeAssertions $assertions $lines)) {$success=$false}
    }

    # A compiler shutdown client can wait for another project's compilation. Track these
    # clients separately through suite exit. Do not terminate a shared compiler or service.
    $clients=0
    $children=0
    $sharedClients=0
    foreach ($child in Get-CimInstance Win32_Process -Filter "ParentProcessId=$($proc.Id)") {
        if (!$child.CreationDate -or !$child.ExecutablePath -or !$child.ExecutablePath.StartsWith($editorDir,[StringComparison]::OrdinalIgnoreCase) -or
            $child.CreationDate.ToUniversalTime() -lt $start.UtcDateTime.AddSeconds(-1) -or
            $child.CreationDate.ToUniversalTime() -gt $finish.UtcDateTime.AddSeconds(1)) {continue}
        $owned=Get-Process -Id $child.ProcessId -ErrorAction SilentlyContinue
        if (!$owned -or $owned.HasExited) {continue}
        # Unity may elect this Editor to start the per-user licensing service for other Editors.
        # Require the exact bundled binary and this Editor's connected PID. Never stop the service.
        if ($child.ExecutablePath -eq (Join-Path $editorDir 'Data\Resources\Licensing\Client\Unity.Licensing.Client.exe') -and
            $child.CommandLine -and !$child.CommandLine.Contains($project.Replace('\','/')) -and
            !$child.CommandLine.Contains($project.Replace('/','\')) -and
            (Select-String -LiteralPath $file -SimpleMatch "Connected to LicensingClient (PId: $($child.ProcessId)," -Quiet)) {
            $sharedClients++
            continue
        }
        $children++
        if ($child.Name -eq 'dotnet.exe' -and $child.CommandLine -match '[/\\]VBCSCompiler\.dll"?\s+"?-shutdown"?\s*$') {
            $pending.Add(@{process=$owned;round=$i})
            $clients++
        } elseif (!$owned.WaitForExit(90000)) {throw "Child timeout $($child.Name) in round $i"}
    }
    Wait-ProjectRelease
    $warning=Select-String -LiteralPath $file -Quiet -Pattern 'Worker process still running after shutdown timeout|Lingering sessions upon destruction of worker manager|Unity Data Store service shutdown timeout'
    # Do not overlap an Editor restart with any tracked shutdown request. An import
    # worker can also outlive the Data Store's "successfully shut down" message.
    $deadline=[DateTimeOffset]::UtcNow.AddSeconds(180)
    while ($pending.Count -and [DateTimeOffset]::UtcNow -lt $deadline) {
        Update-CompilerClients
        if ($pending.Count) {Start-Sleep -Seconds 1}
    }
    if ($pending.Count) {throw "Pending compiler shutdown before leaving round $i"}
    $release='legacy'
    if (Get-Command Wait-UnityProjectRelease -CommandType Function -ErrorAction SilentlyContinue) {
        $release=Get-UnityExitState $file
        Wait-UnityProjectRelease $project $file
    } else {
        # Keep the older conservative barrier when exercising older Demo revisions.
        $grace=if ($warning) {30} else {5}
        for ($sample=0;$sample -lt $grace;$sample+=5) {
            Wait-ProjectRelease
            Start-Sleep -Seconds 5
        }
    }
    Wait-ProjectRelease
    $stable=(Get-FileHash -LiteralPath $lock).Hash -eq $expected
    $rows=@(Select-String -LiteralPath $file -Pattern '^\[SmokeTiming\] ')
    [ordered]@{i=$i;start=$start.ToString('o');finish=$finish.ToString('o');exit=$proc.ExitCode;checks=$checks;expected=$expectedChecks;revision=$revision;baseline=$Baseline
        waitMs=[int]([DateTimeOffset]::UtcNow-$finish).TotalMilliseconds;children=$children;clients=$clients;sharedLicensing=$sharedClients
        release=$release;warning=[bool]$warning;lockStable=$stable;timings=$rows.Count} |
        ConvertTo-Json -Compress | Tee-Object -FilePath "$logs/runs.jsonl" -Append
    if ($proc.ExitCode -or !$stable -or !$success -or $checks -ne $expectedChecks -or $rows.Count -ne 23) {
        throw "Round $i failed. Preserve the output and start a new series after diagnosis."
    }
}
$deadline=[DateTimeOffset]::UtcNow.AddSeconds(90)
while ($pending.Count -and [DateTimeOffset]::UtcNow -lt $deadline) {
    Start-Sleep -Seconds 1
    Update-CompilerClients
}
if ($pending.Count) {throw 'A compiler shutdown request has not completed'}
Wait-ProjectRelease
'PASS'
