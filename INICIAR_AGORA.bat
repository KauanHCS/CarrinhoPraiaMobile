@echo off
title Iniciar Expo - Carrinho de Praia Mobile
color 0A

echo.
echo ========================================
echo   CARRINHO DE PRAIA - MOBILE APP
echo ========================================
echo.
echo Iniciando Expo com tunnel...
echo Isso pode demorar alguns segundos...
echo.
echo IMPORTANTE:
echo - Aguarde aparecer o QR code
echo - Use o Expo Go para escanear
echo - Ou use "Enter URL manually" se QR nao funcionar
echo.

cd /d "%~dp0"

REM Verificar se node_modules existe
if not exist "node_modules" (
    echo Instalando dependencias...
    call npm install
    echo.
)

REM Iniciar Expo com tunnel
call npx expo start --tunnel --clear

pause


