function Get-VerifiedSmokeAssertions($Contract,$Report,[string]$Revision) {
    if ($Revision -cnotmatch '^[a-f0-9]{40}$' -or $Report.commit -cne $Revision -or
        $Report.result -cne 'Passed' -or $Report.repository -cne $Contract.repository -or
        $Report.unityVersion -cne $Contract.unityVersion -or $Contract.stages.Count -ne 11 -or
        ($Report.stages.name -join ',') -cne ($Contract.stages.name -join ',') -or
        @($Report.stages | Where-Object {$_.exitCode -ne 0 -or $_.timedOut}).Count) {
        throw 'Require the passing 11-stage desktop report for this exact checkout'
    }
    $spec=@($Contract.stages | Where-Object name -eq 'editor-smoke')
    $smoke=@($Report.stages | Where-Object name -eq 'editor-smoke')
    if ($spec.Count -ne 1 -or $smoke.Count -ne 1 -or $spec[0].reports.Count -ne 1 -or $smoke[0].reports.Count -ne 1) {
        throw 'Expected exactly one editor-smoke report'
    }
    $actual=$smoke[0].reports[0]
    $expected=$spec[0].reports[0]
    $set=[Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
    foreach ($line in $actual.assertions) {
        if ($line -cnotmatch '^PASS: .+' -or !$set.Add($line)) {throw 'Malformed or duplicate smoke assertion'}
    }
    if ($actual.passedAssertions -ne $set.Count -or $set.Count -lt [math]::Max(272,[int]$expected.minimum)) {
        throw 'Invalid smoke assertion count'
    }
    foreach ($item in $expected.required) {
        if (!$set.Contains("PASS: $item")) {throw "Missing required smoke assertion: $item"}
    }
    return ,$set
}

function Test-SmokeAssertions($Expected,[string[]]$Lines) {
    return ($Lines.Count -eq $Expected.Count -and $Expected.SetEquals($Lines))
}
