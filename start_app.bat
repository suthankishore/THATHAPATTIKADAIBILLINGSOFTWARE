@echo off
echo ===================================================
echo   Thatha Patti Kadai - Launching Application
echo ===================================================
echo.
echo Starting Flask Backend API on http://localhost:5000 ...
start "TPK Backend (Flask)" cmd /k "backend\venv\Scripts\python.exe backend\run.py"

timeout /t 2 >nul

echo Starting React + Vite Frontend on http://localhost:5173 ...
start "TPK Frontend (Vite)" cmd /k "cd frontend && npm run dev"

echo.
echo Application is running!
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000
echo.
