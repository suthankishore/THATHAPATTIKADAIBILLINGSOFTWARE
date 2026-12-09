@echo off
echo ===================================================
echo   Thatha Patti Kadai - Supabase / Django Setup
echo ===================================================
echo.
echo Ensure pos_backend\.env has DATABASE_URL, ADMIN_USERNAME, and ADMIN_PASSWORD configured.
echo.
echo Running Django migrations...
pos_backend\venv\Scripts\python.exe pos_backend\manage.py migrate
if %ERRORLEVEL% NEQ 0 goto :error

echo Creating admin user...
pos_backend\venv\Scripts\python.exe pos_backend\manage.py create_admin
if %ERRORLEVEL% NEQ 0 goto :error

echo Seeding POS categories, products, and settings...
pos_backend\venv\Scripts\python.exe pos_backend\manage.py seed_pos
if %ERRORLEVEL% NEQ 0 goto :error

echo.
echo [SUCCESS] Database migrations and seeding completed!
goto :end

:error
echo.
echo [FAILED] Database setup failed. Verify pos_backend\.env and try again.

:end
pause
