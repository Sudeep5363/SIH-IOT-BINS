@echo off
REM Start YOLOv10 Pro Detection Server with Large Model

echo.
echo ============================================================
echo  IoT BINS - YOLOv10 Pro Multi-Object Detection Server
echo  Model: YOLOv10 Large (yolov10l) - Best Accuracy
echo ============================================================
echo.

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Check if required packages are installed
echo Checking dependencies...
pip show ultralytics >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing required packages...
    pip install ultralytics flask flask-cors opencv-python
)

REM Start the server
echo.
echo Starting YOLOv10 Pro server...
echo Model: YOLOv10 Large (yolov10l)
echo Running on: http://localhost:5000
echo.
echo First run will download the model (~25-50MB)...
echo.
echo Press Ctrl+C to stop the server
echo.

python yolo_server.py

pause
