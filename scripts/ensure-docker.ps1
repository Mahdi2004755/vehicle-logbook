#Requires -Version 5.1
<#
.SYNOPSIS
  Waits for the Docker Desktop Linux engine (fixes "dockerDesktopLinuxEngine pipe not found").

.DESCRIPTION
  If `docker info` fails, launches Docker Desktop and polls until the daemon responds or times out.
  Run after reboot or when compose/cli report "The system cannot find the file specified" for the engine pipe.

  Optional (Administrator PowerShell): set the Windows service to start automatically:
    sc.exe config com.docker.service start= auto
    sc.exe start com.docker.service
#>

$ErrorActionPreference = "Stop"
$dockerExe = "${env:ProgramFiles}\Docker\Docker\Docker Desktop.exe"
$timeoutSec = 120
$intervalSec = 3

function Test-DockerEngine {
    docker info 2>$null | Out-Null
    return ($LASTEXITCODE -eq 0)
}

if (Test-DockerEngine) {
    Write-Host "Docker engine is already up."
    exit 0
}

if (-not (Test-Path $dockerExe)) {
    Write-Error "Docker Desktop not found at: $dockerExe"
    exit 1
}

Write-Host "Starting Docker Desktop..."
Start-Process -FilePath $dockerExe | Out-Null

$deadline = (Get-Date).AddSeconds($timeoutSec)
while ((Get-Date) -lt $deadline) {
    if (Test-DockerEngine) {
        Write-Host "Docker engine is ready."
        exit 0
    }
    Start-Sleep -Seconds $intervalSec
    Write-Host "Waiting for Docker..."
}

Write-Error "Timed out after ${timeoutSec}s. Open Docker Desktop manually and wait until it says 'Engine running'."
exit 2
