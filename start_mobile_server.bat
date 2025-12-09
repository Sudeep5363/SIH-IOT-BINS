@echo off
echo ========================================
echo   Mobile Camera Detection Server
echo ========================================
echo.

echo Activating Python environment...
call venv\Scripts\activate.bat

echo.
echo Installing required packages...
pip install flask flask-cors ultralytics opencv-python pillow numpy

echo.
echo ========================================
echo Starting Detection Server on port 5001
echo ========================================
echo.
python mobile_detection_server.py

pause
