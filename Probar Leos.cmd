@echo off
setlocal
cd /d "%~dp0"
title Leos - Prueba en iPhone
if not exist "node_modules\qrcode\package.json" (
  call npm.cmd ci || goto error
)
if not exist "dist\index.html" (
  call npm.cmd run build:web || goto error
)
echo Deja esta ventana abierta mientras pruebas Leos. Para parar pulsa Ctrl+C.
node scripts\preview.cjs --open
if errorlevel 1 goto error
exit /b
:error
echo No se pudo iniciar Leos. Revisa los mensajes anteriores.
pause
