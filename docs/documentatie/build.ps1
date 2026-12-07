# Compilează documentația cu XeLaTeX (de două ori: cuprins, liste și referințe).
# Rulare:  powershell -File build.ps1
$ErrorActionPreference = 'Continue'
$env:Path = [Environment]::GetEnvironmentVariable('Path','User') + ';' + [Environment]::GetEnvironmentVariable('Path','Machine')
Set-Location $PSScriptRoot
for ($i = 1; $i -le 2; $i++) {
  xelatex -interaction=nonstopmode -file-line-error main.tex *> build.out
}
Write-Host '---- erori ----'
Select-String -Path main.log -Pattern '^\S+\.tex:\d+: ' | Select-Object -First 25 | ForEach-Object { $_.Line }
Write-Host '---- avertismente ----'
Select-String -Path main.log -SimpleMatch -Pattern 'Overfull \hbox', 'Missing character', 'undefined' | Select-Object -First 25 | ForEach-Object { $_.Line }
if (Test-Path main.pdf) { Write-Host ('PDF: ' + (Get-Item main.pdf).Length + ' bytes') }
