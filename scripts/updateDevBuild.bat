@echo off
cd ..

set APP_ENV=development

echo.
echo ===== ANDROID PREBUILD =====
call npx expo prebuild --platform android --clean

if errorlevel 1 (
    echo ERREUR PREBUILD
    pause
    exit /b 1
)

echo.
echo ===== ANDROID BUILD =====
call npx expo run:android

if errorlevel 1 (
    echo ERREUR BUILD ANDROID
    pause
    exit /b 1
)

echo.
echo ===== ENDED =====
pause