param([string[]]$Ids = @())

$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot
$cacheDir = Join-Path $dir 'cache_pubmed'
New-Item -ItemType Directory -Path $cacheDir -Force | Out-Null
$queries = Get-Content -LiteralPath (Join-Path $dir 'queries_phrases.json') -Raw -Encoding UTF8 | ConvertFrom-Json
if ($Ids.Count -gt 0) { $queries = @($queries | Where-Object { $Ids -contains $_.id }) }
$windows = @(
    @{ key = '2016_2019'; range = '"2016/01/01"[Date - Publication] : "2019/12/31"[Date - Publication]' },
    @{ key = '2020_2022'; range = '"2020/01/01"[Date - Publication] : "2022/12/31"[Date - Publication]' },
    @{ key = '2023_2025'; range = '"2023/01/01"[Date - Publication] : "2025/12/31"[Date - Publication]' }
)

function Get-PubMedCount {
    param([string]$Term, [string]$Range)
    $q = '("' + $Term + '"[Title/Abstract]) AND (' + $Range + ')'
    $url = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&rettype=count&term=' + [uri]::EscapeDataString($q) + '&tool=neuro_public_database_atlas&email=research@example.org'
    for ($i = 0; $i -lt 5; $i++) {
        try {
            $r = Invoke-RestMethod -Uri $url -TimeoutSec 30
            return [int]$r.esearchresult.count
        } catch {
            if ($i -eq 4) { throw }
            Start-Sleep -Seconds (1 + $i)
        }
    }
}

$rows = @()
$n = 0
foreach ($q in $queries) {
    $n++
    $cacheFile = Join-Path $cacheDir ($q.id + '.json')
    if (Test-Path -LiteralPath $cacheFile) {
        $row = Get-Content -LiteralPath $cacheFile -Raw -Encoding UTF8 | ConvertFrom-Json
    } else {
        $vals = [ordered]@{}
        foreach ($w in $windows) {
            $vals[$w.key] = Get-PubMedCount $q.term $w.range
            Start-Sleep -Milliseconds 120
        }
        $total = ($vals.Values | Measure-Object -Sum).Sum
        $row = [pscustomobject]@{
            id = $q.id
            term = $q.term
            unit_type = $q.unit_type
            pubmed_2016_2019 = $vals['2016_2019']
            pubmed_2020_2022 = $vals['2020_2022']
            pubmed_2023_2025 = $vals['2023_2025']
            pubmed_2016_2025_total = [int]$total
        }
        $row | ConvertTo-Json | Set-Content -LiteralPath $cacheFile -Encoding UTF8
    }
    $rows += $row
    Write-Output ("{0}/{1} {2} {3} total={4} early={5} mid={6} recent={7}" -f $n,$queries.Count,$q.id,$q.term,$row.pubmed_2016_2025_total,$row.pubmed_2016_2019,$row.pubmed_2020_2022,$row.pubmed_2023_2025)
}
$outPath = Join-Path $dir 'pubmed_counts_2016_2025.json'
$meta = [pscustomobject]@{
    generated_at_utc = [DateTime]::UtcNow.ToString('o')
    source = 'NCBI PubMed E-utilities ESearch'
    query_definition = 'Exact phrase in Title/Abstract, Date - Publication windows 2016-2019, 2020-2022, 2023-2025'
    caveats = @(
        'Counts are database-name-visible PubMed records, not all uses or official publication totals.',
        'PubMed indexing includes multiple publication types; this phase did not exclude reviews, corrections, comments or editorials.',
        'One phrase was used per candidate; false positives/negatives are possible, especially for abbreviations and infrastructure names.'
    )
    results = $rows
}
$meta | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $outPath -Encoding UTF8
Write-Output ("WROTE " + $outPath)
