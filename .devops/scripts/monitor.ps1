# Script de monitoring système
# Usage: .\monitor.ps1

Write-Host "📊 System Monitoring`n" -ForegroundColor Blue

# Vérifier Hardhat Node
Write-Host "🔗 Hardhat Node Status:" -ForegroundColor Yellow
$HardhatPort = Get-NetTCPConnection -LocalPort 8545 -ErrorAction SilentlyContinue
if ($HardhatPort) {
    Write-Host "✅ Running on port 8545" -ForegroundColor Green
} else {
    Write-Host "❌ Not running" -ForegroundColor Red
}

# Vérifier Frontend
Write-Host "`n⚛️  Frontend Status:" -ForegroundColor Yellow
$FrontendPort = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($FrontendPort) {
    Write-Host "✅ Running on port 3000" -ForegroundColor Green
} else {
    Write-Host "❌ Not running" -ForegroundColor Red
}

# Stats système
Write-Host "`n💻 System Resources:" -ForegroundColor Yellow
$CPU = Get-WmiObject Win32_Processor | Select-Object -ExpandProperty LoadPercentage
$Memory = Get-WmiObject Win32_OperatingSystem
$TotalMemoryGB = [math]::Round($Memory.TotalVisibleMemorySize / 1MB, 2)
$FreeMemoryGB = [math]::Round($Memory.FreePhysicalMemory / 1MB, 2)
$UsedMemoryGB = $TotalMemoryGB - $FreeMemoryGB

Write-Host "CPU Usage: $CPU%"
Write-Host "Memory: $UsedMemoryGB GB / $TotalMemoryGB GB used"

$Disk = Get-PSDrive D
$DiskUsedGB = [math]::Round(($Disk.Used / 1GB), 2)
$DiskFreeGB = [math]::Round(($Disk.Free / 1GB), 2)
$DiskTotalGB = $DiskUsedGB + $DiskFreeGB
Write-Host "Disk D: $DiskUsedGB GB / $DiskTotalGB GB used"

# Processus Node.js
Write-Host "`n🟢 Node.js Processes:" -ForegroundColor Yellow
$NodeProcesses = Get-Process node -ErrorAction SilentlyContinue
if ($NodeProcesses) {
    $NodeProcesses | ForEach-Object {
        Write-Host "   PID $($_.Id): $($_.ProcessName) - CPU: $($_.CPU)s"
    }
} else {
    Write-Host "   None running"
}

# Processus npm
$NpmProcesses = Get-Process npm -ErrorAction SilentlyContinue
if ($NpmProcesses) {
    Write-Host "`n📦 npm Processes:" -ForegroundColor Yellow
    $NpmProcesses | ForEach-Object {
        Write-Host "   PID $($_.Id): $($_.ProcessName)"
    }
}

Write-Host ""
