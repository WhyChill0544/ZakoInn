@echo off
setlocal

cd /d "%~dp0.."
node scripts\db-init.js --reset --seed --force-reset
