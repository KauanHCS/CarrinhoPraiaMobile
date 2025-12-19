@echo off
echo ====================================
echo   TESTANDO APP CARRINHO DE PRAIA
echo ====================================
echo.

cd /d "C:\wamp64\www\CarrinhoPraiaMobile"

echo [1] Limpando cache...
call npm run clear-cache

echo.
echo [2] Instalando dependencias se necessario...
call npm install

echo.
echo [3] Iniciando Expo...
echo.
echo IMPORTANTE: Abra o Expo Go no seu celular e escaneie o QR code!
echo.
call npx expo start

pause
