@echo off
echo ========================================
echo   TESTE DE CONECTIVIDADE COM API
echo ========================================
echo.

echo [1/3] Testando conectividade com o servidor...
curl -s http://10.224.217.23/Proj_Carrinho_Praia/src/Controllers/actions.php -X OPTIONS > nul 2>&1
if %errorlevel% == 0 (
    echo [OK] Servidor acessivel
) else (
    echo [ERRO] Servidor nao acessivel - Verifique o IP e se o WAMP esta rodando
    pause
    exit /b 1
)

echo.
echo [2/3] Testando login demo...
curl -s -X POST http://10.224.217.23/Proj_Carrinho_Praia/src/Controllers/actions.php ^
-d "action=login&email=demo@carrinho.com&password=123456" | findstr "success"

echo.
echo [3/3] Testando estrutura da API...
curl -s -X GET "http://10.224.217.23/Proj_Carrinho_Praia/src/Controllers/actions.php?action=getDashboardMetrics" | findstr "success"

echo.
echo ========================================
echo   TESTE CONCLUIDO
echo ========================================
echo.
echo Se todos os testes passaram, a API esta funcionando!
echo Caso contrario, verifique:
echo   1. Se o WAMP esta rodando
echo   2. Se o IP esta correto
echo   3. Se o CORS esta habilitado
echo.
pause
