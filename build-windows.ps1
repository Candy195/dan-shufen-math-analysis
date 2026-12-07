param(
    [string]$Output = (Join-Path (Split-Path -Parent $PSScriptRoot) 'ShuFenDan-Windows-x64-MinerU.zip'),
    [switch]$PrepareOnly
)

$ErrorActionPreference = 'Stop'
$runtime = '.local-runtime/deeptutor/runtimes/1.7.5-a3bbcc70b-x64'
$python = Join-Path $PSScriptRoot "$runtime/python/python.exe"
$sitePackages = Join-Path $PSScriptRoot "$runtime/python/Lib/site-packages"
$overlayName = 'shufendan-markitdown'
$overlay = Join-Path $sitePackages $overlayName
$pth = Join-Path $sitePackages 'shufendan-markitdown.pth'
$lockFile = Join-Path $PSScriptRoot 'markitdown-windows-x64.txt'
$check = 'from importlib.metadata import version; from markitdown import MarkItDown; import mammoth, pandas, pdfplumber, pptx, xlrd; assert version("markitdown") == "0.1.10"; MarkItDown()'

if (-not (Test-Path -LiteralPath $pth)) {
    & $python -m pip --isolated --disable-pip-version-check install --no-cache-dir --only-binary=:all: --no-deps `
        --index-url https://pypi.org/simple --require-hashes --target $overlay --upgrade --requirement $lockFile
    if ($LASTEXITCODE -ne 0) { throw 'Could not prepare the bundled MarkItDown packages.' }
    Set-Content -LiteralPath $pth -Value $overlayName -Encoding ascii
}
& $python -I -B -c $check
if ($LASTEXITCODE -ne 0) { throw 'The bundled MarkItDown runtime failed its import check.' }

$mineruRoot = '.local-runtime/mineru'
$mineruDir = Join-Path $PSScriptRoot $mineruRoot
$mineruPackages = Join-Path $mineruDir 'python-packages'
$mineruExe = Join-Path $mineruDir 'mineru.exe'
$mineruModels = "$mineruRoot/models/OpenDataLab/MinerU-4_models_onnx"
if (-not (Test-Path -LiteralPath (Join-Path $mineruPackages 'mineru-4.2.3.dist-info/METADATA'))) {
    & $python -m pip --isolated --disable-pip-version-check install --only-binary=:all: --no-binary=jieba --no-deps `
        --index-url https://pypi.org/simple --require-hashes --target $mineruPackages --upgrade `
        --requirement (Join-Path $PSScriptRoot 'packaging/mineru-windows-x64.txt')
    if ($LASTEXITCODE -ne 0) { throw 'Could not prepare the isolated MinerU packages.' }
}
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'packaging/mineru-runner.py'), (Join-Path $PSScriptRoot 'packaging/mineru-offline.yaml') -Destination $mineruDir
$compiler = Join-Path $env:WinDir 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
& $compiler /nologo /target:exe "/out:$mineruExe" (Join-Path $PSScriptRoot 'packaging/mineru-launcher.cs')
if ($LASTEXITCODE -ne 0) { throw 'Could not build the bundled MinerU launcher.' }
$mineruVersion = & $mineruExe --version
if ($LASTEXITCODE -ne 0 -or $mineruVersion -ne 'MinerU 4.2.3') { throw 'Could not load MinerU 4.2.3.' }
& $mineruExe --verify-models
if ($LASTEXITCODE -ne 0) { throw 'The bundled MinerU model verification failed.' }
if ($PrepareOnly) { return }

# Explicit allowlist excludes the local workspace and its settings and history.
$files = @(
    'dist', 'server.mjs', 'tutor-surface.mjs', 'tutor-learning-defaults.mjs', 'tutor-model-defaults.mjs',
    'packaging/deeptutor-bootstrap.py', 'packaging/deeptutor_output_tokens.py', 'packaging/deeptutor_identity.py',
    '启动淑芬旦AI.cmd', 'AI答疑使用说明.md',
    '.local-runtime/node.exe', '.local-runtime/LICENSE',
    '.local-runtime/deeptutor/package/app/LICENSE', '.local-runtime/deeptutor/package/app/src', $runtime,
    '.local-runtime/ollama/ollama.exe', '.local-runtime/ollama/lib',
    "$mineruRoot/mineru.exe", "$mineruRoot/mineru-runner.py", "$mineruRoot/mineru-offline.yaml",
    "$mineruRoot/python-packages", $mineruModels
)
$modelRoot = '.local-runtime/ollama/models'
$manifestFile = "$modelRoot/manifests/registry.ollama.ai/library/bge-m3/latest"
$manifest = Get-Content -LiteralPath (Join-Path $PSScriptRoot $manifestFile) -Raw | ConvertFrom-Json
$files += $manifestFile
foreach ($layer in (@($manifest.config) + $manifest.layers)) {
    if ($layer.digest -notmatch '^sha256:[a-f0-9]{64}$') { throw 'Invalid BGE-M3 model manifest.' }
    $files += "$modelRoot/blobs/$($layer.digest.Replace(':', '-'))"
}
$archive = [IO.Path]::GetFullPath($Output)
if (Test-Path -LiteralPath $archive) { throw "The output already exists: $archive" }
& tar.exe -a -cf $archive --options 'zip:hdrcharset=UTF-8,zip:compression-level=3' --exclude='__pycache__' --exclude='*.pyc' -C $PSScriptRoot @files
if ($LASTEXITCODE -ne 0) { throw 'Could not create the portable Windows ZIP.' }
Get-Item -LiteralPath $archive | Select-Object FullName, Length
