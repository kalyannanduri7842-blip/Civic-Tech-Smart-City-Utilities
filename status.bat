@echo off
echo CivicConnect Service Status Check
echo --------------------------------
powershell -NoProfile -Command "try { $b = Invoke-WebRequest -UseBasicParsing http://localhost:8080/api/v1/health -TimeoutSec 2; Write-Output ('Backend (8080) : UP (' + $b.StatusCode + ')') } catch { Write-Output 'Backend (8080) : DOWN' }"
powershell -NoProfile -Command "try { $f = Invoke-WebRequest -UseBasicParsing http://localhost:5173 -TimeoutSec 2; Write-Output ('Frontend (5173): UP (' + $f.StatusCode + ')') } catch { Write-Output 'Frontend (5173): DOWN' }"
exit /b 0
