@echo off
echo ===================================================
echo   Thatha Patti Kadai - Database Setup
echo ===================================================
echo.
if "%~1"=="" (
    set /p PWD="Enter your PostgreSQL 'postgres' user password: "
) else (
    set PWD=%~1
)

echo.
echo Initializing database with provided password...
backend\venv\Scripts\python.exe backend\setup_db.py %PWD%
if %ERRORLEVEL% EQU 0 (
    echo.
    echo [SUCCESS] Database setup and seeding completed!
) else (
    echo.
    echo [FAILED] Could not connect to PostgreSQL. Please verify the password.
)
pause
