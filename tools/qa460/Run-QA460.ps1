param([Parameter(Mandatory=$true)][ValidatePattern('^[a-f0-9]{40}$')][string]$ExpectedCommit)
$ErrorActionPreference = 'Stop'
$project = 'C:\Users\spiri\Documents\Codex\2026-11-15\ca\work\UrbanFracturePublished\.sites-checkout'
$nodeExe = 'C:\Program Files\nodejs\node.exe'
$gitExe = 'C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1117-1425-0_26.1117.1425.0_x64__3k8sg7r9htsxt\dependencies\native\git\cmd\git.exe'
if (!(Test-Path -LiteralPath $nodeExe) -or !(Test-Path -LiteralPath $gitExe)) { throw 'Required existing Node/Git executable is missing. Stop and report this message.' }
$env:PATH = (Split-Path -Parent $gitExe) + ';' + $env:PATH
$env:NODE_PATH = 'C:\Users\spiri\Documents\Codex\2026-11-12\urban-fracture-source-code-audit-and\work\fighter-render-isolation-bglD7W\tools\fighter-render\node_modules'
Push-Location -LiteralPath $project
try {
    & $nodeExe 'tools/qa460/run-outside.cjs' --expected $ExpectedCommit
    $qaExit = $LASTEXITCODE
    if ($qaExit -notin @(0,2)) { throw "QA failed with exit $qaExit. Preserve the output." }
    Write-Host 'Read the final REAL POLICY CHECKS result above. Exit 2 may still indicate independent release/manual holds.'
} finally { Pop-Location }
