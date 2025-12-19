@echo off
echo ========================================
echo   LIMPANDO CACHE DO EXPO/REACT NATIVE
echo ========================================
echo.

echo [1/5] Parando processos Node...
taskkill /F /IM node.exe > nul 2>&1

echo [2/5] Removendo cache do Expo...
if exist ".expo" rd /s /q ".expo"

echo [3/5] Removendo cache do Metro...
if exist "node_modules\.cache" rd /s /q "node_modules\.cache"

echo [4/5] Limpando cache do npm...
npm cache clean --force > nul 2>&1

echo [5/5] Cache limpo!
echo.
echo ========================================
echo   Agora execute: npm start
echo ========================================
pause
