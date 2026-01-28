#!/bin/bash

# 🚀 QUICK START TESTING SCRIPT
# Run this script to set up and run all tests

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║         🧪 SAHAYOG TESTING SUITE - QUICK START               ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Check if we're in the backend directory
if [ ! -f "package.json" ]; then
  echo "❌ Error: Please run this script from the backend directory"
  echo "   cd backend && bash testing/QUICK_START.sh"
  exit 1
fi

echo "📦 Step 1: Checking dependencies..."
if npm list jest supertest > /dev/null 2>&1; then
  echo "✅ Dependencies already installed"
else
  echo "📥 Installing testing dependencies..."
  npm install --save-dev jest supertest
  if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
  else
    echo "❌ Failed to install dependencies"
    exit 1
  fi
fi

echo ""
echo "🔧 Step 2: Checking test configuration..."
if [ -f "jest.config.js" ]; then
  echo "✅ Jest configuration found"
else
  echo "⚙️ Creating Jest configuration..."
  cat > jest.config.js << 'EOF'
module.exports = {
  testEnvironment: 'node',
  testTimeout: 10000,
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/models/index.js'
  ],
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/testing/'
  ]
};
EOF
  echo "✅ Jest configuration created"
fi

echo ""
echo "📋 Step 3: Test Modules Available"
echo "   1. npm run test:auth      - 🔐 Authentication & Authorization (15 tests)"
echo "   2. npm run test:profile   - 👤 User Profile Management (18 tests)"
echo "   3. npm run test:payment   - 💳 Payments & Transactions (28 tests)"
echo "   4. npm run test:admin     - 📊 Admin Dashboard & Reports (18 tests)"
echo "   5. npm test               - 🧪 All Tests (106 tests)"
echo ""

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║              🎯 CHOOSE AN OPTION TO CONTINUE                 ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo "Type the test command you want to run:"
echo ""
echo "Examples:"
echo "  npm run test:auth                - Run only authentication tests"
echo "  npm run test:payment            - Run payment tests (CRITICAL)"
echo "  npm test                        - Run all tests"
echo "  npm run test:coverage           - Generate coverage report"
echo ""
echo "To continue, run one of the commands above in your terminal."
echo ""
echo "ℹ️  For more information, see testing/README.md"
