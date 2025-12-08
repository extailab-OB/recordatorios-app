@echo off
title Iniciando Sistema de Recordatorios
color 0A
echo ===================================================
echo      INICIANDO SISTEMA DE RECORDATORIOS
echo ===================================================
echo.

:: 1. Iniciar Backend (Python Flask)
echo [1/3] Iniciando Servidor Backend (Puerto 5000)...
start "Backend - Recordatorios" cmd /k "python server/app.py"

:: 2. Iniciar Frontend (Vite React)
echo [2/3] Iniciando Interfaz de Usuario (Puerto 5173)...
start "Frontend - Recordatorios" cmd /k "npm run dev"

:: 3. Esperar a que los servicios arranquen
echo [3/3] Esperando a que los servicios esten listos...
timeout /t 5 /nobreak >nul

:: 4. Abrir navegador
echo.
echo Abriendo aplicacion en el navegador...
start http://localhost:5173

echo.
echo ===================================================
echo      SISTEMA INICIADO CORRECTAMENTE
echo ===================================================
echo.
echo NOTA: No cierres las ventanas negras que se abrieron,
echo son el motor de la aplicacion. Si las cierras,
echo el sistema dejara de funcionar.
echo.
pause
