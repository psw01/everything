@echo off
call npm ci || exit /b 1
call npm run test || exit /b 1
call npm run build || exit /b 1
