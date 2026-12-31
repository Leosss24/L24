@echo off
setlocal
cd /d "%~dp0"
title Leos - Expo Go
if not exist "node_modules\.bin\expo.cmd" (
  call npm.cmd ci || goto error
)
echo Inicia sesion con la misma cuenta gratuita de Expo que en el iPhone.
call npx.cmd expo login || goto error
call npm.cmd start
exit /b
:error
pause
