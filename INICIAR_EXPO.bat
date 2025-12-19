@echo off
echo ========================================
echo INICIANDO EXPO COM TUNNEL
echo ========================================
echo.
echo Isso pode demorar alguns segundos...
echo.

cd /d "%~dp0"
call npx expo start --tunnel

pause


