@echo off
echo ===================================================
echo   Thatha Patti Kadai - Launching Application
echo ===================================================
echo.
echo Starting Django Backend API on http://localhost:8000 ...
start "TPK Backend (Django)" cmd /k "pos_backend\venv\Scripts\python.exe pos_backend\manage.py runserver 0.0.0.0:8000"

timeout /t 2 >nul

echo Starting React + Vite Frontend on http://localhost:5173 ...
start "TPK Frontend (Vite)" cmd /k "cd frontend && npm run dev"

echo.
echo Application is running!
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:8000
echo.
