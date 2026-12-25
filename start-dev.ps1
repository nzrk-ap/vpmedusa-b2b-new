[CmdletBinding()]
param(
    [ValidateRange(1, 65535)]
    [int]$BackendPort = 9001,

    [ValidateRange(1, 65535)]
    [int]$StorefrontPort = 3000
)

$ErrorActionPreference = 'Stop'
$backendDirectory = Join-Path $PSScriptRoot 'backend'
$storefrontDirectory = Join-Path $PSScriptRoot 'storefront'
$backendUrl = "http://127.0.0.1:$BackendPort"
$storefrontUrl = "http://localhost:$StorefrontPort"

if ($BackendPort -eq $StorefrontPort) {
    throw 'The backend and storefront need different ports.'
}

$null = Get-Command npm.cmd -CommandType Application
foreach ($directory in @($backendDirectory, $storefrontDirectory)) {
    if (-not (Test-Path -LiteralPath (Join-Path $directory 'node_modules'))) {
        throw "Dependencies are missing in $directory. Run npm ci in that directory first."
    }
}

$listeners = [Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
foreach ($port in @($BackendPort, $StorefrontPort)) {
    if ($listeners.Port -contains $port) {
        throw "Port $port is already in use. Choose another port with -BackendPort or -StorefrontPort."
    }
}

$logDirectory = Join-Path ([IO.Path]::GetTempPath()) ("electrapro-dev-" + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $logDirectory | Out-Null

function Start-DevServer {
    param([string]$Name, [string]$Directory, [string]$Arguments)

    Start-Process -FilePath $env:ComSpec -ArgumentList "/d /c npm.cmd run dev -- $Arguments" `
        -WorkingDirectory $Directory -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput (Join-Path $logDirectory "$Name.log") `
        -RedirectStandardError (Join-Path $logDirectory "$Name.error.log")
}

$backend = $null
$storefront = $null

try {
    Write-Host "Logs: $logDirectory"
    $backend = Start-DevServer 'backend' $backendDirectory "--host 127.0.0.1 --port $BackendPort"

    $deadline = (Get-Date).AddSeconds(90)
    Write-Host "Waiting for Medusa at $backendUrl/health"
    while ($true) {
        if ($backend.HasExited) { throw "Medusa exited before becoming ready. Check the backend logs in $logDirectory." }

        try {
            $health = Invoke-WebRequest -Uri "$backendUrl/health" -UseBasicParsing -TimeoutSec 2
            if ($health.StatusCode -eq 200) { break }
        } catch {
            # The backend may not be listening yet.
        }
        if ((Get-Date) -ge $deadline) { throw "Medusa did not become ready. Check the backend logs in $logDirectory." }
        Start-Sleep -Seconds 1
    }

    $previousBackendUrl = $env:MEDUSA_BACKEND_URL
    $previousBaseUrl = $env:NEXT_PUBLIC_BASE_URL
    try {
        $env:MEDUSA_BACKEND_URL = $backendUrl
        $env:NEXT_PUBLIC_BASE_URL = $storefrontUrl
        $storefront = Start-DevServer 'storefront' $storefrontDirectory "--hostname 127.0.0.1 --port $StorefrontPort"
    } finally {
        $env:MEDUSA_BACKEND_URL = $previousBackendUrl
        $env:NEXT_PUBLIC_BASE_URL = $previousBaseUrl
    }

    Write-Host "Medusa admin: $backendUrl/app"
    Write-Host "Storefront: $storefrontUrl (starting)"
    Write-Host 'Press Ctrl+C to stop both servers.'

    while (-not $backend.HasExited -and -not $storefront.HasExited) {
        Start-Sleep -Seconds 1
    }

    if ($backend.HasExited) { throw "Medusa exited. Check the backend logs in $logDirectory." }
    throw "The storefront exited. Check the storefront logs in $logDirectory."
} finally {
    foreach ($server in @($storefront, $backend)) {
        if ($null -ne $server -and -not $server.HasExited) {
            $cleanup = Start-Process -FilePath (Join-Path $env:SystemRoot 'System32\taskkill.exe') `
                -ArgumentList "/PID $($server.Id) /T /F" -WindowStyle Hidden -Wait -PassThru
            if ($cleanup.ExitCode -ne 0 -and -not $server.HasExited) {
                Write-Warning "Could not stop process $($server.Id). Its logs are in $logDirectory."
            }
        }
    }
}
