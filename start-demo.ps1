param(
    [switch]$Tunnel
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

Write-Host "=== Warehouse Inventory & Stock Movement System ===" -ForegroundColor Cyan

# 1. Load .env if present
if (Test-Path "$Root\.env") {
    Get-Content "$Root\.env" | ForEach-Object {
        if ($_ -match "^\s*([^#=]+?)\s*=\s*(.+?)\s*$") {
            [Environment]::SetEnvironmentVariable($matches[1], $matches[2], "Process")
        }
    }
}
if (-not $env:MYSQL_PASSWORD) { $env:MYSQL_PASSWORD = "warehouse_pass" }
if (-not $env:MYSQL_ROOT_PASSWORD) { $env:MYSQL_ROOT_PASSWORD = "root" }

# 2. Start MySQL container
Write-Host "[1/3] Starting MySQL container..." -ForegroundColor Yellow
docker-compose up -d mysql | Out-Null
for ($i = 0; $i -lt 30; $i++) {
    $health = docker inspect --format "{{.State.Health.Status}}" warehouse-mysql 2>$null
    if ($health -eq "healthy") { break }
    Start-Sleep -Seconds 2
}
Write-Host "      MySQL is healthy on localhost:3307" -ForegroundColor Green

# 3. Start Spring Boot backend
$JarPath = "$Root\backend\target\warehouse-inventory-backend-1.0.0.jar"
if (-not (Test-Path $JarPath)) {
    Write-Host "[2/3] Building backend JAR..." -ForegroundColor Yellow
    Push-Location "$Root\backend"
    $mvn = "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.3\plugins\maven-plugin\lib\maven3\bin\mvn.cmd"
    if (Test-Path $mvn) { & $mvn -o package -DskipTests } else { ./mvnw package -DskipTests }
    Pop-Location
}
Write-Host "[2/3] Starting Spring Boot backend on http://localhost:8080/api ..." -ForegroundColor Yellow
$backendProc = Start-Process -FilePath "java" -ArgumentList "-jar", "`"$JarPath`"" -WorkingDirectory "$Root\backend" -PassThru -WindowStyle Minimized

for ($i = 0; $i -lt 45; $i++) {
    try {
        $resp = Invoke-WebRequest -Uri "http://localhost:8080/api/inventory/dashboard" -UseBasicParsing -TimeoutSec 2
        if ($resp.StatusCode -eq 200) { break }
    } catch {}
    Start-Sleep -Seconds 1
}
Write-Host "      Backend API is UP at http://localhost:8080/api" -ForegroundColor Green

# 4. Start Angular frontend
Write-Host "[3/3] Starting Angular frontend on http://localhost:4200 ..." -ForegroundColor Yellow
$frontendProc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "npx ng serve --port 4200 --host 0.0.0.0 --disable-host-check" -WorkingDirectory "$Root\frontend" -PassThru -WindowStyle Minimized

Write-Host ""
Write-Host "Local App Ready:" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:4200"
Write-Host "  Backend:  http://localhost:8080/api"
Write-Host "  Swagger:  http://localhost:8080/api/swagger-ui.html"

if ($Tunnel) {
    Write-Host ""
    Write-Host "Starting public HTTPS tunnel (Cloudflare Quick Tunnel)..." -ForegroundColor Yellow
    docker run --rm --add-host=host.docker.internal:host-gateway cloudflare/cloudflared:latest tunnel --url http://host.docker.internal:4200
} else {
    Write-Host ""
    Write-Host "Tip: Run '.\start-demo.ps1 -Tunnel' to expose a public HTTPS link." -ForegroundColor Gray
    Write-Host "Press Ctrl+C or close the minimized backend/frontend windows to stop."
}
