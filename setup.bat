@echo off
REM Wheat Disease Detection - Setup Script for Windows

echo.
echo ========================================
echo 🌾 Wheat Disease Detection Setup
echo ========================================
echo.

REM Check Python
echo Checking Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python not found!
    echo.
    echo Please install Python from: https://www.python.org/downloads/
    echo During installation, make sure to check "Add Python to PATH"
    echo.
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('python --version') do set PYTHON_VERSION=%%i
    echo ✓ Found: %PYTHON_VERSION%
)

echo.
echo Installing Python dependencies...
echo.

REM Install TensorFlow
echo Installing TensorFlow...
pip install tensorflow --quiet
if errorlevel 1 (
    echo ⚠️  TensorFlow installation had issues
    echo Retrying with specific version...
    pip install tensorflow==2.13.0 --quiet
)

REM Install OpenCV
echo Installing OpenCV...
pip install opencv-python --quiet

REM Install NumPy
echo Installing NumPy...
pip install numpy --quiet

echo.
echo Verifying installations...
python -c "import tensorflow; print('✓ TensorFlow', tensorflow.__version__)"
python -c "import cv2; print('✓ OpenCV', cv2.__version__)"
python -c "import numpy; print('✓ NumPy', numpy.__version__)"

echo.
echo ========================================
echo ✅ Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Open Terminal 1 and run:  npm run server
echo 2. Open Terminal 2 and run:  npm start
echo 3. Take a wheat photo in the app!
echo.
pause
