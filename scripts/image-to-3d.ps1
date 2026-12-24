param(
    [Parameter(Mandatory=$true)][string]$ImagePath,
    [Parameter(Mandatory=$true)][string]$OutputName
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$triposr = Join-Path $repoRoot "tools\triposr"
$venvPython = Join-Path $triposr ".venv\Scripts\python.exe"
$outputDir = Join-Path $repoRoot "tools\outputs"

if (!(Test-Path $venvPython)) {
    throw "TripoSR venv not found at $venvPython. Run the setup in step 14 first."
}

New-Item -ItemType Directory -Force -Path $outputDir | Out-Null

$absImage = (Resolve-Path $ImagePath).Path
$outDir = Join-Path $outputDir $OutputName

& $venvPython (Join-Path $triposr "run.py") $absImage --output-dir $outDir --model-save-format glb

$glb = Join-Path $outDir "0\mesh.glb"
if (!(Test-Path $glb)) {
    throw "TripoSR did not produce a GLB. Check the output folder: $outDir"
}

$dest = Join-Path $repoRoot "public\models\$OutputName.glb"
Copy-Item $glb $dest -Force
Write-Host "Wrote $dest"