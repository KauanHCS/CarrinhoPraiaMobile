@echo off
title Atualizando para Expo SDK 54
color 0B

echo.
echo ========================================
echo   ATUALIZANDO PARA EXPO SDK 54
echo ========================================
echo.

cd /d "%~dp0"

echo [1/5] Removendo node_modules e package-lock.json...
if exist "node_modules" (
    rmdir /s /q node_modules
    echo node_modules removido
)
if exist "package-lock.json" (
    del package-lock.json
    echo package-lock.json removido
)
echo.

echo [2/5] Limpando cache do npm...
call npm cache clean --force
echo.

echo [3/5] Instalando dependencias do SDK 54...
call npm install --legacy-peer-deps
echo.

echo [4/5] Corrigindo versoes com expo install...
call npx expo install --fix --legacy-peer-deps
echo.

echo [5/5] Verificando instalacao...
call npx expo-doctor
echo.

echo ========================================
echo   ATUALIZACAO CONCLUIDA!
echo ========================================
echo.
echo IMPORTANTE:
echo 1. Atualize o Expo Go no celular para versao 54
echo 2. Execute: npx expo start --tunnel --clear
echo.
pause

