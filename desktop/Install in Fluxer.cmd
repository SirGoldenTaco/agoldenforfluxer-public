@echo off
rem aGolden for Fluxer: puts the plugins into the Fluxer desktop app. To take them out: "Remove from Fluxer.cmd".
chcp 65001 >nul
title aGolden for Fluxer
set "FX=%LOCALAPPDATA%\fluxer_desktop\current\Fluxer.exe"
if not exist "%FX%" (echo The Fluxer desktop app is not on this computer.& pause& exit /b 1)
set ELECTRON_RUN_AS_NODE=1
:again
"%FX%" "%~dp0desktop\setup.cjs" install ask 2>&1
set R=%errorlevel%
if not "%R%"=="4" goto end
set R=0
"%SystemRoot%\System32\choice.exe" /c YN
set A=%errorlevel%
if "%A%"=="1" "%FX%" "%~dp0desktop\setup.cjs" keep yes 2>&1
if "%A%"=="2" "%FX%" "%~dp0desktop\setup.cjs" keep no 2>&1
:end
pause
if "%R%"=="3" goto again
exit /b %R%
