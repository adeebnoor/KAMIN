@echo off
REM ==========================================================
REM  KAMIN - local runner for testing tasks (double-click me)
REM  Lives in the KAMIN root folder.
REM ==========================================================
setlocal
cd /d "%~dp0"
title KAMIN local

where node >nul 2>nul || (echo [!] Node.js is not installed. Install Node 22+ from nodejs.org & pause & exit /b 1)

if not exist "node_modules\" (
  echo [*] First run: installing dependencies ^(npm ci^)...
  call npm ci || (echo [!] npm ci failed & pause & exit /b 1)
)

:menu
echo.
echo  KAMIN local - current branch:
git rev-parse --abbrev-ref HEAD 2>nul
echo  -----------------------------------------
echo   1^) Run the app  ^(http://localhost:5173^)
echo   2^) Run all unit tests  ^(npm test^)
echo   3^) Run Task 01 tests only
echo   4^) Quit
echo  -----------------------------------------
set "choice="
set /p choice=Choose 1-4:

if "%choice%"=="1" goto app
if "%choice%"=="2" goto alltests
if "%choice%"=="3" goto task1
if "%choice%"=="4" exit /b 0
goto menu

:app
echo [*] Regenerating course map, knowledge graph, fonts and OCR assets...
call node scripts/prepare-assets.mjs || (echo [!] prepare-assets failed & pause & goto menu)
echo [*] Starting dev server. Press Ctrl+C to stop it.
call npx vite --open
goto menu

:alltests
call npm test
pause
goto menu

:task1
call npx vitest run tests/fcitCatalog.test.js tests/competencyQuestions.test.js tests/engine.test.js tests/knowledgeGraph.test.js tests/catalogExpansion.test.js
pause
goto menu
