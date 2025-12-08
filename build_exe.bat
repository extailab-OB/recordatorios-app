@echo off
title Construyendo Ejecutable de Recordatorios
color 0B
echo ===================================================
echo      CONSTRUYENDO EJECUTABLE STANDALONE
echo ===================================================
echo.

echo [1/3] Instalando PyInstaller...
pip install pyinstaller
if %errorlevel% neq 0 (
    echo Error al instalar PyInstaller.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/3] Generando ejecutable (esto puede tardar unos minutos)...
pyinstaller recordatorios.spec --clean --noconfirm
if %errorlevel% neq 0 (
    echo Error al generar el ejecutable.
    pause
    exit /b %errorlevel%
)

echo.
echo [3/3] Proceso finalizado.
echo.
echo El ejecutable se encuentra en la carpeta 'dist'.
echo Puedes mover 'dist/Recordatorios.exe' a donde quieras.
echo.
pause
