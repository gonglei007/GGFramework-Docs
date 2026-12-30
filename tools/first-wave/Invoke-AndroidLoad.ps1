#Requires -Version 7.2
# Use a separate pwsh on Windows. This scope bounds only the competing builder.
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$RepositoryRoot,
    [Parameter(Mandatory)][string]$OutputRoot,
    [Parameter(Mandatory)][string]$SmokeRoot,
    [Parameter(Mandatory)][ValidatePattern('^[a-f0-9]{40}$')][string]$Revision,
    [ValidateRange(1,10)][int]$MaxBuilds=4,
    [ValidateRange(1,4)][int]$BuildThreads=2
)
$ErrorActionPreference='Stop'
$repo=(Resolve-Path -LiteralPath $RepositoryRoot).Path
if ((git -C $repo rev-parse HEAD) -ne $Revision) {throw 'Unexpected Demo revision'}
$root=[IO.Path]::GetFullPath($OutputRoot)
if (Test-Path -LiteralPath $root) {throw 'Use fresh output'}
New-Item -ItemType Directory $root|Out-Null
$worker=[Diagnostics.Process]::GetCurrentProcess()
$before=$worker.ProcessorAffinity
$mask=[int64]$before -band 15
if (!$mask) {throw 'No CPUs in the requested mask'}
$oldDotnet=$env:DOTNET_PROCESSOR_COUNT
$oldJava=$env:JAVA_TOOL_OPTIONS
try {
    $worker.ProcessorAffinity=[IntPtr]$mask
    $env:DOTNET_PROCESSOR_COUNT='4'
    $env:JAVA_TOOL_OPTIONS="$oldJava -XX:ActiveProcessorCount=4".Trim()
    for ($i=1;$i -le $MaxBuilds;$i++) {
        if (Test-Path "$SmokeRoot/10.log") {break}
        if (Test-Path "$SmokeRoot/stop") {break}
        if (Test-Path "$SmokeRoot/runs.jsonl") {
            $latest=Get-Content "$SmokeRoot/runs.jsonl" -Tail 1 | ConvertFrom-Json
            if ($latest.exit -ne 0 -or !$latest.lockStable -or $latest.revision -ne $Revision -or $latest.checks -ne $latest.expected) {break}
        }
        if ((git -C $repo rev-parse HEAD) -ne $Revision) {throw 'Demo changed'}
        # Never re-enter cold import while a slow-disk Editor is still exiting.
        & "$PSScriptRoot/Wait-UnityCapacity.ps1" -Log "$root/capacity$i.jsonl" -Drive $repo.Substring(0,1) -Samples 2 -ExcludeRunner
        if ((Test-Path "$SmokeRoot/10.log") -or (Test-Path "$SmokeRoot/stop")) {break}
        $folder="$root/load$i"
        $start=[DateTimeOffset]::UtcNow
        $ok=$false
        try {
            $builder="$repo/tools/ci/Invoke-AndroidRegression.ps1"
            $options=@{}
            if ((Get-Command $builder).Parameters.ContainsKey('BuildThreads')) {
                $options.BuildThreads=$BuildThreads
            }
            & $builder @options -OutputRoot $folder *> "$folder.log"
            if ($LASTEXITCODE) {throw "Build $i failed"}
            $r=Get-Content "$folder/public/android.json" -Raw|ConvertFrom-Json
            if ($r.commit -ne $Revision -or $r.build.abi -ne 'arm64-v8a' -or $r.build.backend -ne 'IL2CPP') {
                throw "Wrong APK for $i"
            }
            if ($options.Count) {
                $compiler=Get-Content "$folder/private/compiler.json" -Raw | ConvertFrom-Json
                if (!$compiler.withinLimit -or $compiler.limit -ne $BuildThreads -or $compiler.peak -gt $BuildThreads) {
                    throw "Missing or excessive ARM64 compilation load in build $i"
                }
            }
            $ok=$true
        } finally {
            [ordered]@{i=$i;begin=$start.ToString('o');end=[DateTimeOffset]::UtcNow.ToString('o')
                mask=$mask;ok=$ok}|ConvertTo-Json -Compress|Tee-Object -FilePath "$root/endload.jsonl" -Append
        }
    }
} finally {
    $env:DOTNET_PROCESSOR_COUNT=$oldDotnet
    $env:JAVA_TOOL_OPTIONS=$oldJava
    $worker.ProcessorAffinity=$before
}
