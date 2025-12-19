@echo off
echo ========================================
echo   REINICIANDO APP - CACHE LIMPO
echo ========================================
echo.

echo [1/4] Parando processos Node...
taskkill /F /IM node.exe > nul 2>&1

echo [2/4] Limpando cache...
if exist ".expo" rd /s /q ".expo"
if exist "node_modules\.cache" rd /s /q "node_modules\.cache"

echo [3/4] Cache limpo!
echo.

echo [4/4] Iniciando Expo com cache limpo...
echo.
start cmd /k "npx expo start --clear"

echo.
echo ========================================
echo   App iniciado!
echo   Escaneie o QR code no Expo Go
echo ========================================
pause
