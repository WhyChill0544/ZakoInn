@echo off
setlocal

cd /d "%~dp0.."

echo ========================================
echo ZakoInn database reset
echo ========================================
echo This script will DROP and recreate database: zakoinn
echo.

set "DB_USER=root"
set "DB_PASSWORD="

if exist ".env" (
  for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
    if "%%A"=="DB_USER" set "DB_USER=%%B"
    if "%%A"=="DB_PASSWORD" set "DB_PASSWORD=%%B"
  )
)

if "%DB_PASSWORD%"=="" (
  echo MySQL user: %DB_USER%
  mysql --default-character-set=utf8mb4 -u %DB_USER% -p -e "DROP DATABASE IF EXISTS zakoinn; CREATE DATABASE zakoinn DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_0900_ai_ci;"
  mysql --default-character-set=utf8mb4 -u %DB_USER% -p < sql\schema.sql
  mysql --default-character-set=utf8mb4 -u %DB_USER% -p zakoinn < sql\seed.sql
  mysql --default-character-set=utf8mb4 -u %DB_USER% -p zakoinn < sql\triggers.sql
  mysql --default-character-set=utf8mb4 -u %DB_USER% -p zakoinn < sql\procedures.sql
) else (
  echo MySQL user: %DB_USER%
  mysql --default-character-set=utf8mb4 -u %DB_USER% -p%DB_PASSWORD% -e "DROP DATABASE IF EXISTS zakoinn; CREATE DATABASE zakoinn DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_0900_ai_ci;"
  mysql --default-character-set=utf8mb4 -u %DB_USER% -p%DB_PASSWORD% < sql\schema.sql
  mysql --default-character-set=utf8mb4 -u %DB_USER% -p%DB_PASSWORD% zakoinn < sql\seed.sql
  mysql --default-character-set=utf8mb4 -u %DB_USER% -p%DB_PASSWORD% zakoinn < sql\triggers.sql
  mysql --default-character-set=utf8mb4 -u %DB_USER% -p%DB_PASSWORD% zakoinn < sql\procedures.sql
)

if errorlevel 1 (
  echo.
  echo Database reset failed.
  echo Please check MySQL password, mysql command path, and SQL files.
  pause
  exit /b 1
)

echo.
echo Database reset finished.
echo.
echo Starting backend...
npm start
