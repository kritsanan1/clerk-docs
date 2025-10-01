#!/bin/bash

# SocialFlow Setup Script
# This script helps set up the development environment

echo "🚀 Setting up SocialFlow..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "📝 Creating .env.local from template..."
    cp .env.example .env.local
    echo "⚠️  Please update .env.local with your actual credentials"
else
    echo "✅ .env.local already exists"
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p logs
mkdir -p uploads

# Set up database (placeholder - would need actual database connection)
echo "🗄️  Database setup..."
echo "⚠️  Please ensure your database is accessible and run database migrations"

# Run type checking
echo "🔍 Running type check..."
npm run type-check

# Run linting
echo "🧹 Running linter..."
npm run lint

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update .env.local with your actual credentials"
echo "2. Set up your database connection"
echo "3. Configure Clerk authentication"
echo "4. Set up Stripe payments"
echo "5. Configure Postforme.dev API"
echo "6. Run 'npm run dev' to start the development server"
echo ""
echo "For detailed setup instructions, see README.md"