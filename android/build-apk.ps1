[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$JavaHome,
    [Parameter(Mandatory)][string]$AndroidJar,
    [Parameter(Mandatory)][string]$BuildTools,
    [Parameter(Mandatory)][string]$SigningDirectory,
    [Parameter(Mandatory)][string]$OutputFile
)

$ErrorActionPreference = 'Stop'
$JavaHome = (Resolve-Path -LiteralPath $JavaHome).Path
$AndroidJar = (Resolve-Path -LiteralPath $AndroidJar).Path
$BuildTools = (Resolve-Path -LiteralPath $BuildTools).Path
$SigningDirectory = [IO.Path]::GetFullPath($SigningDirectory)
$OutputFile = [IO.Path]::GetFullPath($OutputFile)
$java = Join-Path $JavaHome 'bin/java.exe'
$javac = Join-Path $JavaHome 'bin/javac.exe'
$jar = Join-Path $JavaHome 'bin/jar.exe'
$keytool = Join-Path $JavaHome 'bin/keytool.exe'
$aapt = Join-Path $BuildTools 'aapt2.exe'
$zipalign = Join-Path $BuildTools 'zipalign.exe'
$d8 = Join-Path $BuildTools 'lib/d8.jar'
$signer = Join-Path $BuildTools 'lib/apksigner.jar'
$webDir = Join-Path (Split-Path -Parent $PSScriptRoot) 'dist'
$entry = Join-Path $webDir 'index.html'
$scripts = [regex]::Matches((Get-Content -LiteralPath $entry -Raw), '<script src="([\w-]+\.js)"')
$assets = @('index.html') + @($scripts | ForEach-Object { $_.Groups[1].Value })

function Invoke-AndroidTool([string]$Program, [string[]]$Arguments) {
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$([IO.Path]::GetFileName($Program)) exited with code $LASTEXITCODE."
    }
}

$tempRoot = (Resolve-Path -LiteralPath ([IO.Path]::GetTempPath())).Path
$work = Join-Path $tempRoot ('xi-apk-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
try {
    $assetOutput = Join-Path $work 'assets'
    $classOutput = Join-Path $work 'classes'
    New-Item -ItemType Directory -Path $assetOutput,$classOutput | Out-Null
    foreach ($asset in $assets) {
        Copy-Item -LiteralPath (Join-Path $webDir $asset) -Destination $assetOutput
    }
    $splashOutput = Join-Path $assetOutput 'splash'
    New-Item -ItemType Directory -Path $splashOutput | Out-Null
    Get-ChildItem -LiteralPath (Join-Path $webDir 'splash') -File -Filter '*.jpg' | ForEach-Object {
        Copy-Item -LiteralPath $_.FullName -Destination $splashOutput
    }

    # The Windows resource compiler cannot read some Unicode paths.
    $manifest = Join-Path $work 'AndroidManifest.xml'
    $resourceDir = Join-Path $work 'res'
    $platform = Join-Path $work 'android.jar'
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'AndroidManifest.xml') -Destination $manifest
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'res') -Destination $resourceDir -Recurse
    Copy-Item -LiteralPath $AndroidJar -Destination $platform

    $resources = Join-Path $work 'resources.zip'
    $unsigned = Join-Path $work 'unsigned.apk'
    $aligned = Join-Path $work 'aligned.apk'
    $signed = Join-Path $work 'signed.apk'
    Invoke-AndroidTool $aapt @('compile','--dir',$resourceDir,'-o',$resources)
    Invoke-AndroidTool $aapt @('link','-I',$platform,'--manifest',$manifest,'-o',$unsigned,$resources)

    $source = Join-Path $PSScriptRoot 'src/com/ximath/analysis/MainActivity.java'
    Invoke-AndroidTool $javac @('-encoding','UTF-8','--release','8','-classpath',$platform,'-d',$classOutput,$source)
    $classes = @(Get-ChildItem -LiteralPath $classOutput -Recurse -File -Filter '*.class' | ForEach-Object FullName)
    Invoke-AndroidTool $java (@('-cp',$d8,'com.android.tools.r8.D8','--lib',$platform,'--min-api','26','--output',$work) + $classes)
    # jar writes portable ZIP paths for nested assets such as splash/gauss.jpg.
    Invoke-AndroidTool $jar @('--update','--file',$unsigned,'-C',$work,'classes.dex','-C',$work,'assets')
    Invoke-AndroidTool $zipalign @('-f','4',$unsigned,$aligned)

    New-Item -ItemType Directory -Path $SigningDirectory -Force | Out-Null
    $keystore = Join-Path $SigningDirectory 'ximath-signing.p12'
    $passwordFile = Join-Path $SigningDirectory 'password.dpapi'
    $hasKey = Test-Path -LiteralPath $keystore
    if ($hasKey -ne (Test-Path -LiteralPath $passwordFile)) {
        throw 'The signing key and its matching protected password must be restored together.'
    }
    if ($hasKey) {
        $password = Get-Content -LiteralPath $passwordFile -Raw | ConvertTo-SecureString
    } else {
        $random = [byte[]]::new(32)
        [Security.Cryptography.RandomNumberGenerator]::Fill($random)
        $password = ConvertTo-SecureString ([Convert]::ToBase64String($random)) -AsPlainText -Force
    }
    $oldPassword = $env:XI_APK_SIGN_PASSWORD
    try {
        $env:XI_APK_SIGN_PASSWORD = [Net.NetworkCredential]::new('', $password).Password
        if (!$hasKey) {
            Invoke-AndroidTool $keytool @('-genkeypair','-keystore',$keystore,'-storetype','PKCS12',
                '-storepass:env','XI_APK_SIGN_PASSWORD','-alias','ximath','-keyalg','RSA','-keysize','3072',
                '-validity','10000','-dname','CN=Xi Math Analysis')
            ConvertFrom-SecureString $password | Set-Content -LiteralPath $passwordFile -NoNewline
        }
        Invoke-AndroidTool $java @('-jar',$signer,'sign','--ks',$keystore,'--ks-key-alias','ximath',
            '--ks-pass','env:XI_APK_SIGN_PASSWORD','--key-pass','env:XI_APK_SIGN_PASSWORD','--out',$signed,$aligned)
    } finally {
        $env:XI_APK_SIGN_PASSWORD = $oldPassword
    }
    Invoke-AndroidTool $java @('-jar',$signer,'verify','--verbose',$signed)
    Invoke-AndroidTool $zipalign @('-c','4',$signed)
    Copy-Item -LiteralPath $signed -Destination $OutputFile
    Get-Item -LiteralPath $OutputFile
} finally {
    $resolved = Resolve-Path -LiteralPath $work -ErrorAction SilentlyContinue
    if ($resolved -and $resolved.Path -eq $work -and (Split-Path -Parent $resolved.Path) -eq $tempRoot) {
        Remove-Item -LiteralPath $resolved.Path -Recurse -Force
    }
}
