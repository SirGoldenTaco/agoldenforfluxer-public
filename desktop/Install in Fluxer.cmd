@echo off
rem aGolden for Fluxer: puts the plugins into the Fluxer desktop app. To take them out: "Remove from Fluxer.cmd".
chcp 65001 >nul
title aGolden for Fluxer
set "FX=%LOCALAPPDATA%\fluxer_desktop\current\Fluxer.exe"
if not exist "%FX%" (echo The Fluxer desktop app is not on this computer.& pause& exit /b 1)
set ELECTRON_RUN_AS_NODE=1
:again
"%FX%" "%~dp0desktop\setup.cjs" install 2>&1
set R=%errorlevel%
pause
if "%R%"=="3" goto again
