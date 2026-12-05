@echo off
setlocal
set "SHUFENDAN_NODE_EXE="
call :find_node "%~dp0.local-runtime\node.exe"
call :find_node "%ProgramFiles%\nodejs\node.exe"
call :find_node "%LocalAppData%\Programs\nodejs\node.exe"
if not defined SHUFENDAN_NODE_EXE (
  for /f "delims=" %%N in ('where.exe node.exe 2^>nul') do call :find_node "%%N"
)
if not defined SHUFENDAN_NODE_EXE (
  echo Node.js 24 or newer was not found. See the AI setup guide in this folder.
  pause
  exit /b 1
)
if /i "%~1"=="--check" (
  "%SHUFENDAN_NODE_EXE%" --version
  exit /b
)
"%SHUFENDAN_NODE_EXE%" "%~dp0server.mjs" --open
if errorlevel 1 (
  pause
  exit /b 1
)
exit /b 0

:find_node
if defined SHUFENDAN_NODE_EXE exit /b 0
if not exist "%~1" exit /b 0
"%~1" -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)" >nul 2>nul
if not errorlevel 1 set "SHUFENDAN_NODE_EXE=%~1"
exit /b 0
