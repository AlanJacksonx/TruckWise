# ============================================================
# TruckWise - Script Unificado de Inicialização Local (Windows)
# ============================================================
$ErrorActionPreference = "Continue"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Detecta IPv4 local da máquina na rede Wi-Fi/Ethernet
$LocalIP = (Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.InterfaceAlias -notlike "*Loopback*" -and $_.IPAddress -notlike "169.254.*" -and $_.PrefixOrigin -ne "WellKnown" } |
  Select-Object -First 1 -ExpandProperty IPAddress)
if (-not $LocalIP) { $LocalIP = "localhost" }

Write-Host ""
Write-Host "====================================================" -ForegroundColor Green
Write-Host "   TRUCKWISE ECOSYSTEM - INICIALIZACAO LOCAL" -ForegroundColor Green
Write-Host "====================================================" -ForegroundColor Green
Write-Host "IPv4 Local Detectado : $LocalIP" -ForegroundColor Cyan
Write-Host "Backend API          : http://localhost:3000  (LAN: http://${LocalIP}:3000)" -ForegroundColor White
Write-Host "Frontend Web (Admin) : http://localhost:5173" -ForegroundColor White
Write-Host "App Mobile (Expo Web): http://localhost:8081" -ForegroundColor White
Write-Host "====================================================" -ForegroundColor Green
Write-Host ""

# Atualiza EXPO_PUBLIC_API_HOST automaticamente no mobile/.env
Set-Content -Path (Join-Path $RootDir "mobile\.env") -Value "EXPO_PUBLIC_API_HOST=$LocalIP" -Encoding UTF8

# 1. Inicia Backend (NestJS + Prisma SQLite)
$BackDir = Join-Path $RootDir "back-end"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$BackDir'; Write-Host '>>> TRUCKWISE BACKEND (Porta 3000)' -ForegroundColor Green; npm run start:dev"

# Aguarda 3 segundos para o backend subir
Start-Sleep -Seconds 3

# 2. Inicia Frontend Web (Vite + React)
$FrontDir = Join-Path $RootDir "truck-wise-front"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$FrontDir'; Write-Host '>>> TRUCKWISE FRONTEND WEB (Porta 5173)' -ForegroundColor Cyan; npm run dev"

# 3. Inicia Mobile (Expo Web + Metro na porta 8081)
$MobileDir = Join-Path $RootDir "mobile"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$MobileDir'; Write-Host '>>> TRUCKWISE MOBILE EXPO (Porta 8081)' -ForegroundColor Yellow; npx expo start --web --port 8081"

Write-Host "Todos os servicos foram iniciados em janelas dedicadas do PowerShell!" -ForegroundColor Green
Write-Host "Credenciais Seed -> Admin: admin@truckwise.com / 123 | Motorista: motorista@truckwise.com / 123" -ForegroundColor Cyan
