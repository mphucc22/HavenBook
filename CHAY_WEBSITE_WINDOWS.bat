@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Chua cai Node.js. Hay cai Node.js 22 tro len tu https://nodejs.org/
  pause
  exit /b 1
)
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)"
if errorlevel 1 (
  echo Can Node.js 22 tro len.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Dang cai thu vien. Lan dau can ket noi Internet...
  call npm ci
  if errorlevel 1 (
    echo Cai thu vien that bai. Kiem tra ket noi Internet va thu lai.
    pause
    exit /b 1
  )
)
echo Dang build giao dien...
call npm run build
if errorlevel 1 (
  echo Build that bai. Vui long xem thong bao loi phia tren.
  pause
  exit /b 1
)
echo.
echo Khi hien dong HavenBook, mo http://localhost:3001 tren trinh duyet.
echo Giu cua so nay mo. Nhan Ctrl+C de dung.
echo.
call npm start
pause
