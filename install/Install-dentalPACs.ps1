# Dental CBCT install for Windows
# Run in PowerShell:  powershell -ExecutionPolicy Bypass -File .\Install-dentalPACs.ps1

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$msi = Join-Path $env:TEMP "Weasis-4.8.1-x86-64.msi"
$url = "https://github.com/nroduit/Weasis/releases/download/v4.8.1/Weasis-4.8.1-x86-64.msi"

Write-Host "Downloading Weasis..."
Invoke-WebRequest -Uri $url -OutFile $msi
Write-Host "Installing Weasis (you may see a UAC prompt)..."
Start-Process msiexec.exe -ArgumentList "/i `"$msi`" /qn" -Wait

Write-Host "Starting the dentalPACs worklist on http://127.0.0.1:8787"
Set-Location $root
python -m http.server 8787
