param(
    [string]$Portable = (Join-Path (Split-Path -Parent $PSScriptRoot) 'ShuFenDan-Windows-x64-MinerU.zip'),
    [string]$Output = (Join-Path (Split-Path -Parent $PSScriptRoot) 'ShuFenDan-Setup-x64.exe')
)

$ErrorActionPreference = 'Stop'
$archive = Get-Item -LiteralPath $Portable
$outputPath = [IO.Path]::GetFullPath($Output)
if (Test-Path -LiteralPath $outputPath) { throw 'The desktop installer output already exists.' }
$working = Join-Path $PSScriptRoot '.local-runtime/tmp/desktop-sdk'
$desktop = Join-Path $working 'desktop-package'
New-Item -ItemType Directory -Path $working, $desktop -Force | Out-Null
$sdkZip = Join-Path $working 'webview2.nupkg'
$sdk = Join-Path $working 'webview2'
if (!(Test-Path -LiteralPath $sdkZip)) {
    Invoke-WebRequest 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.3537.50/microsoft.web.webview2.1.0.3537.50.nupkg' -OutFile $sdkZip
}
if ((Get-FileHash -LiteralPath $sdkZip).Hash -ne '5EA526BBD728ADDA0DA4D31219267E96460494A427E4894C4E09D9F320F4B9AA') { throw 'WebView2 SDK verification failed.' }
[IO.Compression.ZipFile]::ExtractToDirectory($sdkZip, $sdk, $true)
$bootstrapper = Join-Path $working 'MicrosoftEdgeWebview2Setup.exe'
if (!(Test-Path -LiteralPath $bootstrapper)) {
    Invoke-WebRequest 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile $bootstrapper
}
$signature = Get-AuthenticodeSignature -LiteralPath $bootstrapper
if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Microsoft Corporation') { throw 'WebView2 bootstrapper signature verification failed.' }

$sourceIcon = Join-Path $PSScriptRoot 'android/res/drawable-nodpi/launcher_dan_shufen_art.png'
$icon = Join-Path $working 'desktop.ico'
Add-Type -AssemblyName System.Drawing
$image = [Drawing.Image]::FromFile($sourceIcon)
$iconFile = [IO.File]::Create($icon)
$writer = [IO.BinaryWriter]::new($iconFile)
try {
    $frames = foreach ($size in 16, 24, 32, 48, 64, 128, 256) {
        $bitmap = [Drawing.Bitmap]::new($size, $size)
        $graphics = [Drawing.Graphics]::FromImage($bitmap)
        $png = [IO.MemoryStream]::new()
        try {
            $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.DrawImage($image, 0, 0, $size, $size)
            $bitmap.Save($png, [Drawing.Imaging.ImageFormat]::Png)
            [pscustomobject]@{ Size=$size; Bytes=$png.ToArray() }
        } finally { $png.Dispose(); $graphics.Dispose(); $bitmap.Dispose() }
    }
    $writer.Write([uint16]0); $writer.Write([uint16]1); $writer.Write([uint16]$frames.Count)
    $offset = 6 + 16 * $frames.Count
    foreach ($frame in $frames) {
        $dimension = [byte]($frame.Size % 256)
        $writer.Write($dimension); $writer.Write($dimension); $writer.Write([uint16]0)
        $writer.Write([uint16]1); $writer.Write([uint16]32)
        $writer.Write([uint32]$frame.Bytes.Length); $writer.Write([uint32]$offset)
        $offset += $frame.Bytes.Length
    }
    foreach ($frame in $frames) { $writer.Write([byte[]]$frame.Bytes) }
} finally { $writer.Dispose(); $image.Dispose() }

$csc = Join-Path $env:WinDir 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
$core = Join-Path $sdk 'lib/net462/Microsoft.Web.WebView2.Core.dll'
$winforms = Join-Path $sdk 'lib/net462/Microsoft.Web.WebView2.WinForms.dll'
$loader = Join-Path $sdk 'runtimes/win-x64/native/WebView2Loader.dll'
$stub = Join-Path $working 'setup-stub.exe'
$windowsApp = Join-Path $desktop 'DanShuFen.exe'
$desktopManifest = Join-Path $PSScriptRoot 'packaging/desktop-window.manifest'
& $csc /nologo /target:winexe /platform:x64 /codepage:65001 "/win32icon:$icon" "/win32manifest:$desktopManifest" "/out:$windowsApp" "/r:$core" "/r:$winforms" /r:System.Net.Http.dll /r:System.Web.Extensions.dll (Join-Path $PSScriptRoot 'packaging/desktop-window.cs')
if ($LASTEXITCODE -ne 0) { throw 'Desktop launcher compilation failed.' }
& $csc /nologo /target:winexe /platform:x64 /codepage:65001 "/win32icon:$icon" "/out:$stub" /r:System.IO.Compression.dll (Join-Path $PSScriptRoot 'packaging/desktop-installer.cs')
if ($LASTEXITCODE -ne 0) { throw 'Windows installer compilation failed.' }
Copy-Item -LiteralPath $core,$winforms,$loader,$bootstrapper,(Join-Path $PSScriptRoot 'packaging/desktop-start.mjs') -Destination $desktop
Copy-Item -LiteralPath (Join-Path $sdk 'LICENSE.txt') -Destination (Join-Path $desktop 'WebView2-LICENSE.txt')
$extras = Join-Path $working 'desktop.zip'
if (Test-Path -LiteralPath $extras) { Remove-Item -LiteralPath $extras }
[IO.Compression.ZipFile]::CreateFromDirectory($desktop, $extras)
$extrasLength = (Get-Item -LiteralPath $extras).Length
$setupLength = (Get-Item -LiteralPath $stub).Length + $archive.Length + $extrasLength + 24
if ($setupLength -ge 4GB) { throw 'The single-file Windows installer would exceed the 4 GiB limit.' }
$installer = [IO.File]::Open($outputPath,[IO.FileMode]::CreateNew)
try {
    foreach ($part in $stub, $archive.FullName, $extras) {
        $inputFile = [IO.File]::OpenRead($part)
        try { $inputFile.CopyTo($installer, 4194304) } finally { $inputFile.Dispose() }
    }
    $trailer = [IO.BinaryWriter]::new($installer)
    $trailer.Write([long]$archive.Length)
    $trailer.Write([long]$extrasLength)
    $trailer.Write([uint64]0x31544F4F42534644)
    $trailer.Flush()
} finally { $installer.Dispose() }
Get-Item -LiteralPath $outputPath | Select-Object FullName,Length
