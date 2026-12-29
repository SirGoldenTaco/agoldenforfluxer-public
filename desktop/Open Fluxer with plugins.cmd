@echo off
rem aGolden for Fluxer: opens Fluxer, and first puts the plugins back if a Fluxer update took them out.
chcp 65001 >nul
set "FX=%LOCALAPPDATA%\fluxer_desktop\current\Fluxer.exe"
if not exist "%FX%" (echo The Fluxer desktop app is not on this computer.& pause& exit /b 1)
set ELECTRON_RUN_AS_NODE=1
:again
"%FX%" "%~dp0desktop\setup.cjs" again ask 2>&1
set R=%errorlevel%
if "%R%"=="3" (pause& goto again)
if not "%R%"=="4" goto ready
set R=0
"%SystemRoot%\System32\choice.exe" /c YN
set A=%errorlevel%
if "%A%"=="1" "%FX%" "%~dp0desktop\setup.cjs" keep yes 2>&1
if "%A%"=="2" "%FX%" "%~dp0desktop\setup.cjs" keep no 2>&1
:ready
if not "%R%"=="0" pause
set ELECTRON_RUN_AS_NODE=
start "" "%LOCALAPPDATA%\fluxer_desktop\Fluxer.exe"
