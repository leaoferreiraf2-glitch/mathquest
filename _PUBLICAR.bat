@echo off
chcp 65001 >nul
title MathQuest — Publicar no GitHub + Vercel

set "PATH=C:\Program Files\Git\bin;C:\Program Files\Git\cmd;%PATH%"
set "PROJECT=C:\Users\Fabrício\math-game"

echo.
echo ╔══════════════════════════════════════════════════╗
echo ║       MATHQUEST — PUBLICAÇÃO AUTOMÁTICA          ║
echo ║         GitHub + Vercel (deploy gratuito)        ║
echo ╚══════════════════════════════════════════════════╝
echo.
echo Projeto: %PROJECT%
echo.

cd /d "%PROJECT%"

echo ─────────────────────────────────────────
echo  PASSO 1/3 — Verificando repositório Git
echo ─────────────────────────────────────────
git log --oneline -3
echo.

echo ─────────────────────────────────────────
echo  PASSO 2/3 — Enviando código ao GitHub
echo ─────────────────────────────────────────
echo  → Uma janela do browser vai abrir para login.
echo    Faça login no GitHub e clique em "Authorize".
echo.
git push -u origin main

if %ERRORLEVEL% NEQ 0 (
  echo.
  echo [ERRO] Push falhou. Verifique sua conexão e tente novamente.
  pause
  exit /b 1
)

echo.
echo [OK] Código enviado ao GitHub com sucesso!
echo.

echo ─────────────────────────────────────────
echo  PASSO 3/3 — Deploy na Vercel (gratuito)
echo ─────────────────────────────────────────
echo  → O browser vai abrir para login na Vercel.
echo    Faça login e o deploy acontece automaticamente.
echo.

npx vercel --prod --yes 2>&1

if %ERRORLEVEL% NEQ 0 (
  echo.
  echo [AVISO] Vercel precisa de login interativo.
  echo  Execute: npx vercel --prod
  echo.
) else (
  echo.
  echo ════════════════════════════════════════
  echo  DEPLOY CONCLUIDO COM SUCESSO!
  echo  Acesse o link acima no browser.
  echo ════════════════════════════════════════
)

echo.
pause
