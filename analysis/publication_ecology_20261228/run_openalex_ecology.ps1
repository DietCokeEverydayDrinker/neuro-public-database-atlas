param(
    [string[]]$Ids = @(),
    [switch]$WithSources
)

$ErrorActionPreference = 'Stop'
$base = 'https://api.openalex.org/works'
$dir = $PSScriptRoot
$cacheDir = Join-Path $dir 'cache_ps'
New-Item -ItemType Directory -Path $cacheDir -Force | Out-Null
$queries = Get-Content -LiteralPath (Join-Path $dir 'queries_phrases.json') -Raw -Encoding UTF8 | ConvertFrom-Json
if ($Ids.Count -gt 0) {
    $queries = @($queries | Where-Object { $Ids -contains $_.id })
}

function Get-OpenAlexJson {
    param([string]$Url)
    for ($i = 0; $i -lt 6; $i++) {
        try {
            return Invoke-RestMethod -Uri $Url -TimeoutSec 30 -Headers @{ 'User-Agent' = 'neuro-public-database-atlas/1.0' }
        } catch {
            if ($i -eq 5) { throw }
            Start-Sleep -Seconds (1 + $i)
        }
    }
}

function Get-WorksUrl {
    param([string]$Term, [string]$GroupBy, [int]$PerPage)
    $filter = 'title_and_abstract.search:"' + $Term + '",publication_year:2016-2025,type:article,primary_location.source.type:journal'
    return $base + '?filter=' + [uri]::EscapeDataString($filter) + '&group_by=' + [uri]::EscapeDataString($GroupBy) + '&per-page=' + $PerPage + '&mailto=research@example.org'
}

$rows = @()
$n = 0
foreach ($q in $queries) {
    $n++
    $cacheFile = Join-Path $cacheDir ($q.id + '.json')
    if (Test-Path -LiteralPath $cacheFile) {
        $row = Get-Content -LiteralPath $cacheFile -Raw -Encoding UTF8 | ConvertFrom-Json
    } else {
        $yearResp = Get-OpenAlexJson (Get-WorksUrl $q.term 'publication_year' 100)
        $years = [ordered]@{}
        foreach ($g in $yearResp.group_by) { $years[[string]$g.key] = [int]$g.count }
        $row = [pscustomobject]@{
            id = $q.id
            term = $q.term
            unit_type = $q.unit_type
            openalex_work_count = [int]$yearResp.meta.count
            years = [pscustomobject]$years
            top_sources = @()
            source_group_count = $null
            top200_article_coverage = $null
        }
    }
    if ($WithSources -and @($row.top_sources).Count -eq 0 -and $row.openalex_work_count -gt 0) {
        try {
            $srcResp = Get-OpenAlexJson (Get-WorksUrl $q.term 'primary_location.source.id' 200)
            $src = @($srcResp.group_by | ForEach-Object {
                [pscustomobject]@{ id = $_.key; name = $_.key_display_name; count = [int]$_.count }
            })
            $row.top_sources = $src
            $row.source_group_count = [int]$srcResp.meta.count
            if ($row.openalex_work_count -gt 0) {
                $row.top200_article_coverage = [math]::Round(1000 * (($src | Measure-Object count -Sum).Sum / $row.openalex_work_count)) / 10
            }
        } catch {
            Write-Warning ("Source profile failed for " + $q.id + ": " + $_.Exception.Message)
        }
    }
    $row | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $cacheFile -Encoding UTF8
    $rows += $row
    Write-Output ("{0}/{1} {2} total={3} sources={4} coverage={5}" -f $n,$queries.Count,$q.id,$row.openalex_work_count,$row.source_group_count,$row.top200_article_coverage)
}

$out = [pscustomobject]@{
    generated_at_utc = [DateTime]::UtcNow.ToString('o')
    source = 'OpenAlex Works API via PowerShell Invoke-RestMethod'
    filter_definition = 'Exact phrase in title_and_abstract.search; publication_year 2016-2025; type=article; primary_location.source.type=journal'
    caveats = @(
        'Counts are title/abstract-name-visible original journal articles, not all uses or official publication totals.',
        'Preprints, reviews, editorials, books, conference abstracts and articles not naming the database in title/abstract are excluded.',
        'One high-signal phrase was used per candidate; ambiguous abbreviations may retain false positives and full-name-only queries may miss abbreviation-only papers.',
        'Top-source counts retain at most the first 200 journal groups returned by OpenAlex.'
    )
    queries = $rows
}
$outPath = Join-Path $dir 'openalex_raw_2026-12-28.json'
$out | ConvertTo-Json -Depth 12 | Set-Content -LiteralPath $outPath -Encoding UTF8
Write-Output ("WROTE " + $outPath)
