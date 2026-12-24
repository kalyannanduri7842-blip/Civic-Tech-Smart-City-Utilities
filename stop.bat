@echo off
echo Stopping CivicConnect services on ports 8080 and 5173...
powershell -NoProfile -Command "foreach ($port in 8080,5173) { Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue; Write-Output ('Stopped PID ' + $_ + ' on port ' + $port) } }"
echo CivicConnect services stopped.
exit /b 0
