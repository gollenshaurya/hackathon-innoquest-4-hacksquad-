#!/bin/bash
# Installation Script for Notes-to-Quiz Application
# This script automates the setup process

set -e  # Exit on error

echo "🚀 Starting Notes-to-Quiz Installation..."
echo ""

# Step 1: Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v14+"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✓ Node.js version: $(node --version)"
echo "✓ npm version: $(npm --version)"
echo ""

# Step 2: Install Backend Dependencies
echo "📦 Installing Backend Dependencies..."
cd backend
npm install --save
cd ..
echo "✓ Backend dependencies installed"
echo ""

# Step 3: Install Frontend Dependencies
echo "📦 Installing Frontend Dependencies..."
cd frontend
npm install --save
cd ..
echo "✓ Frontend dependencies installed"
echo ""

# Step 4: Setup Environment Files
echo "⚙️  Setting up environment files..."

# Backend .env
if [ ! -f backend/.env ]; then
    cat > backend/.env << EOF
MONGO_URI=mongodb://localhost:27017/notes-to-quiz
JWT_SECRET=dev_secret_key_change_in_production_123
PORT=5000
NODE_ENV=development
EOF
    echo "✓ Created backend/.env"
else
    echo "⚠️  backend/.env already exists, skipping"
fi

# Frontend .env
if [ ! -f frontend/.env ]; then
    cat > frontend/.env << EOF
REACT_APP_API_URL=http://localhost:5000/api
EOF
    echo "✓ Created frontend/.env"
else
    echo "⚠️  frontend/.env already exists, skipping"
fi

echo ""
echo "✅ Installation Complete!"
echo ""
echo "📝 Next Steps:"
echo "1. Make sure MongoDB is running:"
echo "   mongod"
echo ""
echo "2. (Optional) Load demo data:"
echo "   cd backend && npm run seed"
echo ""
echo "3. Start backend (Terminal 1):"
echo "   cd backend && npm run dev"
echo ""
echo "4. Start frontend (Terminal 2):"
echo "   cd frontend && npm start"
echo ""
echo "5. Open browser:"
echo "   http://localhost:3000"
echo ""
echo "💡 Demo credentials (after running seed):"
echo "   Email: alex@example.com"
echo "   Password: password123"
echo ""
echo "📚 For more help, see QUICKSTART.md"
echo ""
