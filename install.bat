@echo off
REM Installation Script for Notes-to-Quiz Application (Windows)
REM This script automates the setup process

echo 🚀 Starting Notes-to-Quiz Installation...
echo.

REM Check prerequisites
echo 📋 Checking prerequisites...

where node >nul 2>nul
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js v14+
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo ❌ npm is not installed.
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
for /f "tokens=*" %%i in ('npm --version') do set NPM_VER=%%i

echo ✓ Node.js version: %NODE_VER%
echo ✓ npm version: %NPM_VER%
echo.

REM Step 2: Install Backend Dependencies
echo 📦 Installing Backend Dependencies...
cd backend
call npm install --save
cd ..
echo ✓ Backend dependencies installed
echo.

REM Step 3: Install Frontend Dependencies
echo 📦 Installing Frontend Dependencies...
cd frontend
call npm install --save
cd ..
echo ✓ Frontend dependencies installed
echo.

REM Step 4: Setup Environment Files
echo ⚙️  Setting up environment files...

REM Backend .env
if not exist backend\.env (
    (
        echo MONGO_URI=mongodb://localhost:27017/notes-to-quiz
        echo JWT_SECRET=dev_secret_key_change_in_production_123
        echo PORT=5000
        echo NODE_ENV=development
    ) > backend\.env
    echo ✓ Created backend\.env
) else (
    echo ⚠️  backend\.env already exists, skipping
)

REM Frontend .env
if not exist frontend\.env (
    (
        echo REACT_APP_API_URL=http://localhost:5000/api
    ) > frontend\.env
    echo ✓ Created frontend\.env
) else (
    echo ⚠️  frontend\.env already exists, skipping
)

echo.
echo ✅ Installation Complete!
echo.
echo 📝 Next Steps:
echo 1. Make sure MongoDB is running (or use MongoDB Atlas)
echo.
echo 2. (Optional) Load demo data:
echo    cd backend
echo    npm run seed
echo.
echo 3. Start backend (PowerShell/CMD 1):
echo    cd backend
echo    npm run dev
echo.
echo 4. Start frontend (PowerShell/CMD 2):
echo    cd frontend
echo    npm start
echo.
echo 5. Open browser:
echo    http://localhost:3000
echo.
echo 💡 Demo credentials (after running seed):
echo    Email: alex@example.com
echo    Password: password123
echo.
echo 📚 For more help, see QUICKSTART.md
echo.
