@echo off
rem aGolden for Fluxer: puts the plugins back after a Fluxer update. Fluxer starts this when it closes to update itself, only if
rem you switched "Put the plugins back after a Fluxer update" on in the aG menu. It waits until the update is done, at most five minutes.
setlocal
set "SYS=%SystemRoot%\System32"
set "DIR=%LOCALAPPDATA%\fluxer_desktop"
set ELECTRON_RUN_AS_NODE=
set N=0
:wait
"%SYS%\ping.exe" -n 2 127.0.0.1 >nul
set /a N+=1
if exist "%DIR%\current\resources\app.asar" goto put
if %N% geq 300 goto open
if %N% lss 5 goto wait
rem no update is being put in any more, and Fluxer is as it was: with the plugins
"%SYS%\tasklist.exe" /fi "imagename eq Update.exe" /nh 2>nul | "%SYS%\find.exe" /i "Update.exe" >nul && goto wait
rem it may have finished between the two questions: look once more
if exist "%DIR%\current\resources\app.asar" goto put
goto open
:put
set N=0
set ELECTRON_RUN_AS_NODE=1
:again
"%DIR%\current\Fluxer.exe" "%~dp0setup.cjs" again >nul 2>&1
if %errorlevel% equ 0 goto open
"%SYS%\ping.exe" -n 3 127.0.0.1 >nul
set /a N+=1
if %N% lss 20 goto again
:open
set ELECTRON_RUN_AS_NODE=
rem Fluxer's update program still has work after the new folder is in (its shortcuts, closing what is left of the old Fluxer):
rem Fluxer is opened when that is done, at most 40 seconds later
set N=0
:busy
"%SYS%\tasklist.exe" /fi "imagename eq Update.exe" /nh 2>nul | "%SYS%\find.exe" /i "Update.exe" >nul || goto start
"%SYS%\ping.exe" -n 2 127.0.0.1 >nul
set /a N+=1
if %N% lss 40 goto busy
:start
if "%~1"=="open" start "" "%DIR%\Fluxer.exe"
