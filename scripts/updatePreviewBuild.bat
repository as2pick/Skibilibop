@echo off
cd ..

set APP_ENV=preview

echo.
echo ===== ADNROID PREBUILD =====
call npx expo prebuild --platform android --clean

if errorlevel 1 (
    echo PREBUILD ERROR
    pause
    exit /b 1
)

echo.
echo ===== BUILD ANDROID PREVIEW =====
call gradlew.bat -p android assembleRelease

if errorlevel 1 (
    echo ANDROID BUILD ERROR
    pause
    exit /b 1
)

echo.
echo ===== ADB INSTALL =====
adb install -r android\app\build\outputs\apk\release\app-release.apk

if errorlevel 1 (
    echo ADB INSTALL ERROR
    pause
    exit /b 1
)

echo.
echo ===== SUCESS =====
pause