@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

if not exist "logs" mkdir "logs"

if exist ".env" (
  for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
    set "line=%%A"
    if not "!line!"=="" if not "!line:~0,1!"=="#" set "%%A=%%B"
  )
)

set "MVN_CMD=mvn"
where mvn >nul 2>&1
if errorlevel 1 (
  for /f "delims=" %%F in ('dir /s /b "%USERPROFILE%\.m2\wrapper\dists\mvn.cmd" 2^>nul') do set "MVN_CMD=%%F"
)

echo Starting CivicConnect Backend on http://localhost:8080 ...
start "CivicConnect-Backend" /B cmd /c "cd /d ""%~dp0backend"" && ""%MVN_CMD%"" spring-boot:run > ""%~dp0logs\backend.log"" 2>&1"

echo Starting CivicConnect Frontend on http://localhost:5173 ...
start "CivicConnect-Frontend" /B cmd /c "cd /d ""%~dp0frontend"" && npm run dev > ""%~dp0logs\frontend.log"" 2>&1"

echo Waiting for services to come online...
powershell -NoProfile -Command "for ($i=0; $i -lt 30; $i++) { try { $r = Invoke-WebRequest -UseBasicParsing http://localhost:8080/api/v1/health -TimeoutSec 2; if ($r.StatusCode -eq 200) { Write-Output 'Backend UP (8080)'; break } } catch { Start-Sleep -Seconds 2 } }"
powershell -NoProfile -Command "for ($i=0; $i -lt 15; $i++) { try { $r = Invoke-WebRequest -UseBasicParsing http://localhost:5173 -TimeoutSec 2; if ($r.StatusCode -eq 200) { Write-Output 'Frontend UP (5173)'; break } } catch { Start-Sleep -Seconds 1 } }"

echo.
echo CivicConnect URLs:
echo   Frontend : http://localhost:5173
echo   Backend  : http://localhost:8080
echo   Swagger  : http://localhost:8080/swagger-ui/index.html
echo   Logs     : logs\backend.log , logs\frontend.log
exit /b 0
